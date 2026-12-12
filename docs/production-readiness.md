# Production readiness checklist

- [ ] Rotate the secret key that was shared in chat.
- [ ] Deploy Edge Function and set secrets in Supabase, never in frontend files.
- [ ] Set APP_ORIGIN to the exact deployed origin.
- [ ] Configure Supabase Auth Site URL and Redirect URLs.
- [ ] Test sign-up, email confirmation, sign-in, sign-out and session expiry.
- [ ] Test per-user row-level security with two separate accounts.
- [ ] Add rate limiting and bot protection to authentication and Edge Functions.
- [ ] Review privacy notice, terms, cookie/data retention and support process.
- [ ] Confirm market-data providers permit the intended commercial use.
- [ ] Obtain qualified legal advice and an authorized execution/payment partner before any live-money feature.
- [ ] Arrange independent security review, monitoring, backups and incident response.

This package is a starter implementation and has not undergone a penetration test or live-money certification.
