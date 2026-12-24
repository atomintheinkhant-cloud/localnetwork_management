# Local Network Management

Next.js 16 + Supabase starter for the ZTE F671Y voucher-management project.

## Included
- Supabase SSR email/password admin login.
- Admin dashboard and voucher generation UI.
- Cryptographically random voucher codes; only SHA-256 hashes are stored.
- Initial database migration with RLS and a server-role-only atomic activation function.
- Vercel-ready Next.js structure.

## Critical network limitation
This is not yet a working captive portal or router access controller. The ZTE F671Y has been verified only for browser-authenticated connected-client XML data. Captive Portal, external portal redirect, RADIUS, and supported client authorization have not been verified. Vercel cannot directly reach the router private address 192.168.1.1. A secure local gateway/agent or router-supported external authentication integration may be needed. Do not sell vouchers as Internet access until end-to-end router enforcement is implemented and tested.

## Setup
1. Create/link the intended Supabase project.
2. Apply supabase/migrations/202612240001_initial_schema.sql in Supabase SQL Editor.
3. Create an admin user in Supabase Auth and set its trusted app_metadata to {"role":"admin"}.
4. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to the deployment environment.
5. Run npm install, npm run dev.
6. Import this GitHub repository into Vercel as a Next.js project.

Never expose the Supabase secret key in NEXT_PUBLIC variables or commit .env.local. Current scaffold does not yet use a secret key in the app.

## Manual steps still required
- Connect the intended Supabase project; no projects were returned by the connected Supabase account listing at scaffold time.
- Apply and verify the migration.
- Configure admin app_metadata.role.
- Add Supabase environment variables to Vercel.
- Import/link this repository in Vercel.
- Verify router captive portal and client authorization capability before enabling customer voucher access.
