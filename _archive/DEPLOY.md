# Deploy stockdsale.com (v0.3 — dynamic app)

Stockd v0.3 is a **dynamic Next.js app** (auth, server actions, webhooks, DB). Static-host paths (cPanel, drag-drop) **do not work** anymore.

> **You hit Cloudflare's "uploader does not yet support projects that require a build process" error?** That's because Cloudflare Pages drag-drop only takes a pre-built static folder. Use one of the paths below — **Vercel is the easy one**, **Cloudflare via `wrangler` is the harder one**.

---

## ✅ Path A — Vercel (recommended, ~10 min)

Easiest. Zero config. Server actions + webhooks work natively.

### 1. Provision Postgres (Neon)

1. https://neon.tech → free account.
2. Create project `stockd`. Copy the **pooled** connection string → `DATABASE_URL`.
3. In Neon SQL editor:
   ```sql
   CREATE EXTENSION IF NOT EXISTS pgcrypto;
   CREATE EXTENSION IF NOT EXISTS citext;
   ```

### 2. Resend (transactional email)

1. https://resend.com → sign up.
2. Add domain `stockdsale.com` → set SPF + DKIM records on your DNS host → verify.
3. Generate API key → save as `RESEND_API_KEY`.

### 3. Binance Pay (default checkout)

1. https://merchant.binance.com → apply (KYB required).
2. **API Management** → generate API key + secret.
3. **Webhooks** → set endpoint `https://stockdsale.com/api/webhooks/binance-pay`.

### 4. Push to GitHub

```bash
cd stockdsale-site
git init && git add . && git commit -m "Stockd v0.3"
gh repo create stockdsale --private --source=. --push
```

### 5. Deploy to Vercel

1. https://vercel.com/new → import the repo.
2. Framework auto-detects Next.js.
3. **Install command:** `npm install --legacy-peer-deps`
4. **Build command:** `npm run build`
5. **Environment variables (Production + Preview):**
   ```
   DATABASE_URL=postgres://...neon-pooler...
   BETTER_AUTH_SECRET=<openssl rand -base64 32>
   BETTER_AUTH_URL=https://stockdsale.com
   NEXT_PUBLIC_SITE_URL=https://stockdsale.com
   RESEND_API_KEY=re_xxx
   EMAIL_FROM=Stockd <hello@stockdsale.com>
   ADMIN_EMAILS=you@example.com
   BINANCE_PAY_API_KEY=xxx
   BINANCE_PAY_API_SECRET=xxx
   ```
6. Deploy.
7. Push schema to Neon (one-time):
   ```bash
   DATABASE_URL=... npm run db:push
   ```
8. **Vercel → Settings → Domains:**
   - Apex `stockdsale.com` → A record `76.76.21.21`
   - `www.stockdsale.com` → CNAME `cname.vercel-dns.com`

Done. Skip to the **First admin** section below.

---

## ⚙️ Path B — Cloudflare Pages via `wrangler` (advanced)

Cloudflare's web uploader cannot build the project. You must build locally with the Cloudflare adapter, then ship via `wrangler`.

### 1. Same prep as Path A, steps 1-3

(Neon + Resend + Binance Pay)

### 2. Add Cloudflare-specific deps once

```bash
cd stockdsale-site
npm install --save-dev @cloudflare/next-on-pages wrangler --legacy-peer-deps
```

`wrangler.jsonc` is already in the repo. Build script `pages:build` and deploy script `pages:deploy` are already in `package.json`.

### 3. Set production env vars on Cloudflare

Through the dashboard or CLI:

```bash
npx wrangler pages project create stockdsale --production-branch=main
npx wrangler pages secret put DATABASE_URL --project-name=stockdsale
npx wrangler pages secret put BETTER_AUTH_SECRET --project-name=stockdsale
npx wrangler pages secret put BETTER_AUTH_URL --project-name=stockdsale
npx wrangler pages secret put NEXT_PUBLIC_SITE_URL --project-name=stockdsale
npx wrangler pages secret put RESEND_API_KEY --project-name=stockdsale
npx wrangler pages secret put EMAIL_FROM --project-name=stockdsale
npx wrangler pages secret put ADMIN_EMAILS --project-name=stockdsale
npx wrangler pages secret put BINANCE_PAY_API_KEY --project-name=stockdsale
npx wrangler pages secret put BINANCE_PAY_API_SECRET --project-name=stockdsale
```

### 4. Push schema, then deploy

```bash
DATABASE_URL=... npm run db:push
npm run pages:deploy
```

`pages:deploy` runs `@cloudflare/next-on-pages` to compile the app for the Workers runtime, then uploads via `wrangler pages deploy`.

### 5. Custom domain

In the Cloudflare dashboard → Pages → stockdsale → Custom domains → add `stockdsale.com` and `www`. If your domain DNS is already on Cloudflare it self-configures.

### Caveats vs Vercel

- All Node-specific code must work in the Workers runtime. The `nodejs_compat` flag is on (see `wrangler.jsonc`), and the only Node API we use is `node:crypto` which is supported.
- Cold starts on Pages Functions are usually faster than Vercel.
- If anything breaks, the simplest fix is to switch to Vercel.

---

## ❌ Paths that no longer work in v0.3

- **Drag-drop static upload to Cloudflare Pages.** Triggered the error you saw. v0.3 has server-side code; there is nothing to drag and drop.
- **Netlify drag-drop / cPanel / shared hosts.** Same reason.
- **`output: "export"` static export.** Removed in v0.3 because auth + server actions need a runtime.

---

## After it's live (either path)

### First admin

1. Go to `https://stockdsale.com/sign-up/` and create your account.
2. On Neon SQL editor:
   ```sql
   UPDATE users SET role='admin' WHERE email='you@email.com';
   ```
3. Reload `/dashboard/`. Admin links appear.

### Smoke test

- [ ] Sign up + sign in works.
- [ ] Submit `/waitlist/` — row in `waitlist_signups`, admin email received.
- [ ] As admin, manually flip a test user to `role='seller'`.
- [ ] As that seller, set storefront on `/dashboard/seller/`, submit a product.
- [ ] As admin, approve from `/dashboard/admin/products/`.
- [ ] Sign in as a buyer, hit `/p/<slug>/`, click **Pay with Binance**, complete a real (or sandbox) Binance Pay flow. Order goes to `paid` → `delivered`.

### Search Console + Bing

1. https://search.google.com/search-console — verify domain via DNS TXT. Submit `https://stockdsale.com/sitemap.xml`.
2. https://www.bing.com/webmasters — same.

---

## Optional next steps

- Cloudflare in front (free WAF + bot management).
- Upstash Redis for fraud rate limits.
- R2 bucket when you wire file upload.
- Flip PayPal on later: set `PAYPAL_CLIENT_ID` + `PAYPAL_SECRET`, fill in the verifier in `app/api/webhooks/paypal/route.ts`.
