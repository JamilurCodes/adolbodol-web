# AdolBodol Web

Next.js 16 App Router frontend for **AdolBodol**, a role-based community marketplace for buying and selling pre-owned goods.

- Frontend repository: https://github.com/JamilurCodes/adolbodol-web
- Backend repository: https://github.com/JamilurCodes/adolbodol-api
- Live frontend URL: https://adolbodol-web.vercel.app
- Live API URL: https://adolbodol-api.vercel.app

## Features

- Public storefront: home page, listings with server-side search/filter/sort/pagination, listing details, categories, about, contact, terms, privacy, custom 404 and `/unauthorized`.
- Buyer dashboard: overview, orders and order details, payment history, payment recovery, wishlist, reviews, seller application and profile settings.
- Seller dashboard (approved sellers only): overview with pending shipments, listings, create/edit listing, sales, payment history, purchases and profile.
- Admin dashboard: analytics, users, sellers, seller applications, listings, categories, orders, transactions, reviews and profile.
- Payments: Stripe Checkout return verification and bounded status polling without webhooks, retry for eligible orders, checkout-attempt cancellation and explicit order cancellation.
- Loading skeletons, empty/error states, Motion `Reveal` sections with reduced-motion support and safe image fallbacks via `listingImageSrc()`.

## Tech Stack

- Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript 5
- Tailwind CSS 4 (`@tailwindcss/turbopack`), Base UI/shadcn-style components, Motion, lucide-react, react-icons
- Better Auth with MongoDB adapter and JWT plugin
- Express API and MongoDB (shared database with `adolbodol-api`)

## Architecture

The frontend shares one MongoDB database with the Express API. Better Auth owns the `user` collection and issues JWTs; Express verifies those JWTs against Better Auth's JWKS endpoint and reloads the role and ban state from MongoDB.

- Server Components use `serverApiFetch` in `src/lib/server-api.ts`, which mints a JWT from request headers with `auth.api.getToken`.
- Browser calls use `apiFetch` in `src/lib/api.ts`, which fetches a JWT from `/api/auth/token` and sends it to the API as a Bearer token.
- Do not add a second token store and never call `apiFetch` from Server Components.
- `requireDashboardRole` in `src/lib/dashboard.ts` guards role dashboards and redirects wrong-role users to `/unauthorized`.
- `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL` and the API's `BETTER_AUTH_URL` must match the public frontend origin.
- `MONGODB_URI` and `MONGODB_DB_NAME` must match the API's database configuration.

## Environment Variables

Copy `.env.example` to `.env.local` (or `.env`) and fill in real values. Never commit `.env*` files.

| Variable | Required | Purpose |
|---|---|---|
| `BETTER_AUTH_SECRET` | Yes | Strong random secret, server-side only (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | Yes | Public frontend origin hosting Better Auth; must match API |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Yes | Public auth origin used by the browser client (normally same as above) |
| `BETTER_AUTH_TRUSTED_ORIGINS` | No | Comma-separated additional trusted origins (for example preview domains) |
| `MONGODB_URI` | Yes | MongoDB connection string shared with the API |
| `MONGODB_DB_NAME` | Yes | Database name, same as API `DB_NAME` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | No | Optional Google OAuth |
| `NEXT_PUBLIC_API_URL` | Yes | Express API origin |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical public frontend origin for metadata, robots and sitemap |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_ADDRESS` | No | Optional public contact details; hidden when blank |
| `NEXT_PUBLIC_SOCIAL_FACEBOOK`, `NEXT_PUBLIC_SOCIAL_INSTAGRAM`, `NEXT_PUBLIC_SOCIAL_X` | No | Optional valid http(s) social URLs; icons hidden when blank |

## Local Setup

Requirements: Node.js 20+ (22 recommended), npm, MongoDB and the sibling API running.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The API must be running at `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`).

### Demo Accounts

Demo data is created by the backend seed, not by this app:

```bash
# In ../adolbodol-api with SEED_PASSWORD set (development/test database only)
npm run seed
```

See `https://github.com/JamilurCodes/adolbodol-api` for seed details and default demo emails. Demo seeding is refused in production and never contains real Stripe transactions.

## Production Build and Deployment

```bash
npm run build
npm start
```

- Deploy this repository as a Next.js app (for example Vercel) with root directory `adolbodol-web`.
- Set all required environment variables in the hosting provider. `NEXT_PUBLIC_*` values are embedded at build time, so set them before building and redeploy after changes.
- Set `BETTER_AUTH_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the final public HTTPS origin.
- Set `NEXT_PUBLIC_API_URL` to the deployed API HTTPS origin.
- Set the API's `BETTER_AUTH_URL` to this same frontend origin and its `CLIENT_URL` to the frontend origin.
- Add only intentional preview origins to `BETTER_AUTH_TRUSTED_ORIGINS` and the API's `CORS_ORIGINS`.
- Private routes and Better Auth handlers are dynamic; normal Next.js production serving supports refresh on these routes. No custom rewrite is required for `NEXT_PUBLIC_API_URL`.
- Google OAuth is optional; if enabled, configure the authorized redirect URI using the Better Auth callback path.

## Payment Notes

- Payments use Stripe Checkout with server-side verification only. There is no webhook endpoint and no webhook secret.
- `/payment/success` requires a signed-in session, verifies with `POST /api/payments/verify`, then polls `GET /api/payments/status/:orderId` a bounded number of times and stops on final states. When unauthenticated, the full `session_id`/`order_id` query is preserved in the sign-in `callbackURL` so verification continues after login.
- Payment/API failures never clear the Better Auth session.
- Stripe merchant accounts are generally unavailable to businesses registered in Bangladesh; live charges require a legitimate entity in a Stripe-supported country. Test mode works with a Stripe test account; unpaid create/verify/cancel/expiry and retry flows have been verified live in test mode, while a completed paid test remains unverified. SSLCommerz is not implemented.

## Verification

No automated test suite is configured. Local checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Latest local results:

- `npm run lint` passed
- `npx tsc --noEmit` passed
- `npm run build` passed (all routes compiled)
- Isolated full-stack integration QA passed 20/20 checks (auth, RBAC, marketplace workflows, Stripe test-mode unpaid checkout/verify/cancel/retry, document access control, analytics, AI graceful degradation)
- Targeted SSR/API checks passed for payment callback preservation on redirect to sign-in, wishlist initial saved state, existing-review rendering, seller profile save, and paid-order listing edit rules

## Related Repository

Backend API: https://github.com/JamilurCodes/adolbodol-api
