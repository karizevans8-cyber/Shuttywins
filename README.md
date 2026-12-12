# SHUTTYWINS

A responsive market-information and practice-order website. It is not a brokerage, exchange, wallet, or live trading system.

## Already configured
- Supabase project URL: `https://syndycgktzuoansjapeh.supabase.co`
- Browser publishable key: prefilled in `web/config.js`
- Database schema: user reports the SQL setup ran successfully.

## Included
- Responsive market dashboard
- Public crypto market prices and charts (CoinGecko public API)
- Indicative FX reference rates (Frankfurter)
- Supabase email/password registration and login
- Per-user practice activity history
- Supabase Edge Function for server-side practice activity inserts
- Security headers configuration for Vercel

## Deploy the website
1. Extract this ZIP.
2. Create a GitHub repository named `shuttywins`.
3. Upload the contents of this folder, keeping the `web` folder.
4. In Vercel, import the repository.
5. Set Vercel's Root Directory to `web`, then deploy.
6. The site is preconfigured with the supplied project URL and publishable key.

## Configure Supabase Auth
In Supabase Authentication → URL Configuration, set the Site URL to your deployed website URL. Add that URL to Redirect URLs. Use your actual deployed domain.

## Deploy the Edge Function
The Edge Function source is in `supabase/functions/place-practice-order/index.ts`.
Deploy it using the Supabase CLI or a supported deployment workflow. Configure these Edge Function secrets securely:
- `SUPABASE_URL` = `https://syndycgktzuoansjapeh.supabase.co`
- `SUPABASE_PUBLISHABLE_KEY` = your current public publishable key
- `SUPABASE_SECRET_KEY` = a newly rotated secret key (never put it in browser code or commit it to GitHub)
- `APP_ORIGIN` = exact deployed website origin, e.g. `https://your-site.vercel.app`

Do not send secrets in chat. The secret key previously shared in chat should be rotated before production use.

## Important limitations
- The order ticket records practice activity only. It does not route orders to any market.
- No real-money trading, binary options, deposits, withdrawals, custody, wallet, or M-Pesa payments are implemented.
- Crypto and FX feeds are public informational feeds, not guaranteed executable quotes. Check provider terms, rate limits and commercial-use permissions before business use.
- Security headers are a baseline, not a penetration test or security guarantee. Before any public commercial launch, add rate limiting, bot protection, admin MFA, monitoring, backups, privacy/terms disclosures, incident response, and independent security review.
- Do not describe simulated activity as live trading. Real execution and customer-money handling require an appropriately authorized provider and legal review.
SHUTTYWINS website deployment update 
