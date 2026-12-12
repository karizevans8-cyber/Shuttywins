import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "https://YOUR-SITE.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!token) return json({ error: "Sign in required" }, 401);

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 5000) return json({ error: "Request too large" }, 413);
    body = JSON.parse(raw);
  } catch { return json({ error: "Invalid JSON" }, 400); }

  const instrument = body.instrument;
  const side = body.side;
  const orderType = body.order_type;
  const quantity = Number(body.quantity);
  if (typeof instrument !== "string" || !/^[A-Z0-9_/-]{2,24}$/.test(instrument) ||
      !["buy", "sell"].includes(String(side)) ||
      !["market", "limit"].includes(String(orderType)) ||
      !Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) {
    return json({ error: "Invalid practice order fields" }, 400);
  }

  const url = Deno.env.get("SUPABASE_URL")!;
  const publishableKey = Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;
  const secretKey = Deno.env.get("SUPABASE_SECRET_KEY")!;
  if (!url || !publishableKey || !secretKey) return json({ error: "Backend is not configured" }, 500);

  const authClient = createClient(url, publishableKey, { auth: { persistSession: false } });
  const { data: userData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !userData.user) return json({ error: "Invalid or expired session" }, 401);

  const admin = createClient(url, secretKey, { auth: { persistSession: false } });
  const { error } = await admin.from("practice_orders").insert({
    user_id: userData.user.id, instrument, side, order_type: orderType, quantity, status: "recorded"
  });
  if (error) return json({ error: "Could not save practice activity" }, 500);
  return json({ ok: true, notice: "Practice activity recorded. No live order was sent." });
});
