# Architecture

- `web/`: static responsive frontend. Only the Supabase URL and publishable key are exposed here.
- Supabase Auth: email/password accounts.
- `profiles`: one profile per authenticated user.
- `practice_orders`: user-owned practice activity, protected by RLS for reads.
- `place-practice-order`: validates the user's access token, validates fields and inserts a practice record server-side using a secret stored in Edge Function environment variables.
- Public data feeds: CoinGecko for crypto market information; Frankfurter for indicative FX reference rates.

No live execution, custody, payment processing or customer balance ledger exists in this version.
