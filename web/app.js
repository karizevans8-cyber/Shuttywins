(() => {
  const cfg = window.SHUTTYWINS_CONFIG || {};
  const $ = id => document.getElementById(id);
  const money = n => new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:n<1?6:2}).format(n);
  let supabase = null, session = null, crypto = [], chart = null, signup = false;
  $("year").textContent = new Date().getFullYear();

  if (window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_PUBLISHABLE_KEY) {
    supabase = window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY);
    supabase.auth.getSession().then(({data}) => { session=data.session; updateAuth(); loadHistory(); });
    supabase.auth.onAuthStateChange((_event,newSession)=>{session=newSession;updateAuth();loadHistory();});
    $("connection").textContent="Supabase configured";
  } else $("connection").textContent="Configuration missing";

  function updateAuth(){
    $("authOpen").classList.toggle("hidden",!!session);
    $("signOut").classList.toggle("hidden",!session);
    $("accountState").textContent=session ? (session.user.email||"Signed in") : "Guest";
  }
  $("authOpen").onclick=()=>{$("authDialog").showModal();};
  $("signOut").onclick=async()=>{await supabase?.auth.signOut();};
  $("toggleAuth").onclick=()=>{signup=!signup;$("authTitle").textContent=signup?"Create your account":"Welcome back";$("authSubmit").textContent=signup?"Create account":"Sign in";$("toggleAuth").textContent=signup?"Already registered? Sign in":"Need an account? Create one";};
  $("authForm").onsubmit=async e=>{
    e.preventDefault(); if(!supabase){$("authMessage").textContent="Supabase configuration is missing.";return;}
    $("authSubmit").disabled=true;
    const email=$("email").value.trim(),password=$("password").value;
    const result=signup?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    $("authSubmit").disabled=false;
    $("authMessage").textContent=result.error?result.error.message:(signup?"Check your email for the confirmation link.":"Signed in successfully.");
    if(!result.error&&!signup)$("authDialog").close();
  };

  async function loadCrypto(){
    $("marketStatus").textContent="Refreshing public market data";
    try{
      const ids="bitcoin,ethereum,solana,binancecoin,ripple,dogecoin";
      const r=await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&price_change_percentage=24h`);
      if(!r.ok)throw new Error("Market data temporarily unavailable");
      crypto=await r.json();
      $("cryptoGrid").innerHTML=crypto.map(c=>`<article class="coin" data-id="${c.id}"><div class="coin-top"><span class="coin-name">${c.name}<span class="coin-symbol">${c.symbol.toUpperCase()}</span></span><span class="muted small">#${c.market_cap_rank||"—"}</span></div><div class="price">${money(c.current_price)}</div><div class="change ${(c.price_change_percentage_24h||0)>=0?"up":"down"}">${(c.price_change_percentage_24h||0)>=0?"+":""}${Number(c.price_change_percentage_24h||0).toFixed(2)}% <span class="muted small">24h</span></div></article>`).join("");
      document.querySelectorAll(".coin").forEach(el=>el.onclick=()=>selectCoin(el.dataset.id));
      $("marketStatus").textContent="Public market data connected";
      selectCoin("bitcoin");
    }catch(e){$("cryptoGrid").innerHTML=`<div class="loading">${e.message}. Try refreshing later.</div>`;$("marketStatus").textContent="Market feed unavailable";}
  }
let chartTimer = null;

  async function selectCoin(id){
    const c = crypto.find(x => x.id === id);
    if (!c) return;

    $("chartTitle").textContent = `${c.symbol.toUpperCase()} / USD`;
    $("chartPrice").textContent = money(c.current_price);

    try {
      const r = await fetch(
        `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=1`
      );
      if (!r.ok) throw new Error("Chart feed unavailable");

      const d = await r.json();
      const points = (d.prices || []).slice(-30);

      const ctx = $("priceChart").getContext("2d");
      if (chart) chart.destroy();

      chart = new Chart(ctx, {
        type: "line",
        data: {
          labels: points.map(p =>
            new Date(p[0]).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit"
            })
          ),
          datasets: [{
            data: points.map(p => p[1]),
            borderColor: "#77e0bd",
            backgroundColor: "rgba(119,224,189,.10)",
            fill: true,
            tension: .3,
            pointRadius: 0,
            borderWidth: 2
          }]
        },
        options: {
          animation: { duration: 700 },
          responsive: true,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: "#91a0b8", maxTicksLimit: 6 }, grid: { display: false } },
            y: { ticks: { color: "#91a0b8" }, grid: { color: "#263247" } }
          }
        }
      });

      if (chartTimer) clearInterval(chartTimer);

      chartTimer = setInterval(async () => {
        try {
          const latest = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`
          );
          if (!latest.ok) return;

          const prices = await latest.json();
          const price = prices[id]?.usd;
          if (!price || !chart) return;

          chart.data.labels.push(new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
          }));
          chart.data.datasets[0].data.push(price);

          if (chart.data.labels.length > 30) {
            chart.data.labels.shift();
            chart.data.datasets[0].data.shift();
          }

          chart.update();
          $("chartPrice").textContent = money(price);
        } catch (e) {
          console.log("Price update unavailable", e);
        }
      }, 60000);

    } catch (e) {
      $("chartTitle").textContent =
        `${c.symbol.toUpperCase()} / USD · chart unavailable`;
    }
  }
  async function loadFx(){
    try{const r=await fetch("https://api.frankfurter.app/latest?from=EUR&to=USD,GBP,KES,JPY");if(!r.ok)throw new Error();const d=await r.json();$("fxGrid").innerHTML=Object.entries(d.rates).map(([k,v])=>`<article class="fx"><span>EUR / ${k}</span><strong>${Number(v).toLocaleString(undefined,{maximumFractionDigits:4})}</strong><span>1 EUR = ${k}</span></article>`).join("");}
    catch{$("fxGrid").innerHTML='<div class="loading">FX reference rates are temporarily unavailable.</div>';}
  }
  $("refresh").onclick=()=>{loadCrypto();loadFx();};
  $("orderForm").onsubmit=async e=>{
    e.preventDefault();const msg=$("orderMessage");
    if(!session){msg.textContent="Please sign in before recording practice activity."; $("authDialog").showModal();return;}
    const body={instrument:$("instrument").value,side:$("side").value,order_type:$("orderType").value,quantity:Number($("quantity").value)};
    if(!Number.isFinite(body.quantity)||body.quantity<=0){msg.textContent="Enter a valid positive quantity.";return;}
    const {data:{session:current}}=await supabase.auth.getSession();
    try{
      const r=await fetch(cfg.EDGE_FUNCTION_URL,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${current.access_token}`},body:JSON.stringify(body)});
      const out=await r.json();if(!r.ok)throw new Error(out.error||"Could not record practice activity.");
      msg.textContent=out.notice||"Practice activity recorded. No live order was sent.";loadHistory();
    }catch(err){msg.textContent=err.message;}
  };
  async function loadHistory(){
    if(!session||!supabase){$("history").textContent="Sign in to view your practice history.";return;}
    const {data,error}=await supabase.from("practice_orders").select("instrument,side,order_type,quantity,status,created_at").order("created_at",{ascending:false}).limit(25);
    if(error){$("history").textContent="Practice history is not available yet.";return;}
    if(!data.length){$("history").textContent="No practice orders recorded yet.";return;}
    $("history").innerHTML=`<table><thead><tr><th>Market</th><th>Side</th><th>Type</th><th>Quantity</th><th>Status</th><th>Date</th></tr></thead><tbody>${data.map(x=>`<tr><td>${escapeHtml(x.instrument)}</td><td>${escapeHtml(x.side)}</td><td>${escapeHtml(x.order_type)}</td><td>${x.quantity}</td><td>${escapeHtml(x.status)}</td><td>${new Date(x.created_at).toLocaleString()}</td></tr>`).join("")}</tbody></table>`;
  }
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  loadCrypto();loadFx();
})();
