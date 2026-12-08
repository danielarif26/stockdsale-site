# Stockd v0.5 — Beta launch guide

You are deploying a **beta marketplace**, not a fully-launched product. Treat every real payment as manual review until you've smoke-tested everything below.

> **What "beta" means here.** Crypto verification is manual. PayPal is happy-path only. Refunds are admin-pushed manually. No virus scan. No rate limiting. Run it, take a few small orders, fix what breaks before opening to the world.

You will need accounts on:

- **GitHub** (free) — to host code.
- **Vercel** (free Hobby plan) — to run the app.
- **Neon** (free) — to host Postgres.
- **Cloudflare** (free) — for R2 file storage + custom domain DNS.
- **Resend** (free) — to send email.
- **PayPal Developer** (free) — only if you want PayPal at checkout. Optional for now.

Total cost: $0 for beta traffic. You only pay if you exceed free tiers.

---

## Step 1 — Unzip the project + look at it

On your computer (Mac or Linux):

```bash
mkdir -p ~/stockd
cd ~/stockd
unzip /path/to/stockdsale-site-v5.zip
ls
```

You should see folders: `app`, `components`, `lib`, `db`, `data`, `public`, plus files `package.json`, `next.config.mjs`, etc.

If you're on Windows: right-click → Extract All, then open the folder in your terminal (PowerShell or WSL).

Open the folder in VS Code (or any editor): `code .`

Read [`AUDIT_v0.5_security.md`](../reports/AUDIT_v0.5_security.md) and [`CHANGES_v0.5.md`](../reports/CHANGES_v0.5.md) so you know what exists.

---

## Step 2 — Install dependencies

You need **Node.js 20 or newer** installed. Check:

```bash
node --version
```

If it says `v18.x` or older, install Node 20 from <https://nodejs.org/> first.

Then in the project folder:

```bash
npm install --legacy-peer-deps
```

The `--legacy-peer-deps` flag is required because `better-auth` and `drizzle-kit` have a peer-dependency disagreement.

Wait until you see `added N packages`. No errors should appear.

---

## Step 3 — Create the database (Neon)

1. Go to <https://neon.tech> → **Sign up** (free).
2. **Create project** → name it `stockd`.
3. After creation, on the project dashboard, you will see a **Connection string**. Pick the **Pooled connection** dropdown. It looks like:
   ```
   postgres://USER:PASSWORD@ep-xxx-pooler.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
4. **Copy and save it** — you'll use it as `DATABASE_URL`.
5. Click **SQL Editor** (left sidebar) → run this once:
   ```sql
   CREATE EXTENSION IF NOT EXISTS pgcrypto;
   CREATE EXTENSION IF NOT EXISTS citext;
   ```

---

## Step 4 — Set environment variables (locally first)

In the project folder:

```bash
cp .env.example .env.local
```

Open `.env.local` in your editor and fill in **at minimum**:

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
DATABASE_URL=postgres://...neon-pooled...     # from Step 3
BETTER_AUTH_SECRET=                            # generate next
BETTER_AUTH_URL=http://localhost:3000
EMAIL_FROM=Stockd <hello@stockdsale.com>       # placeholder until Step 8
ADMIN_EMAILS=your-real-email@example.com
CRON_SECRET=                                   # generate next
```

Generate strong secrets:

```bash
# macOS / Linux:
echo "BETTER_AUTH_SECRET=$(openssl rand -base64 32)"
echo "CRON_SECRET=$(openssl rand -base64 32)"
```

Paste the two generated values into `.env.local`.

R2, PayPal, Resend — leave those blank for now; we'll fill them in their own steps.

---

## Step 5 — Push the database schema

```bash
npm run db:push
```

This reads `db/schema.ts` and creates **all the tables** in your Neon database. It is safe to re-run; Drizzle only applies changes.

If you see a permission error, your `DATABASE_URL` is wrong — go back to Step 3 and copy the pooled string again.

---

## Step 6 — Run locally and create your admin user

```bash
npm run dev
```

Open <http://localhost:3000>. You should see the homepage.

1. Click **Get started** → sign up with your real email + a password.
2. After sign-up you'll land on `/dashboard/`. You're a buyer right now.
3. **Make yourself admin.** In Neon SQL Editor:
   ```sql
   UPDATE users SET role='admin' WHERE email='your-real-email@example.com';
   ```
4. Refresh the dashboard. You should now see the **Admin** section in the sidebar.

> **Important.** Before going to production, also set up at least one **trusted** buyer account and one **trusted** seller account for smoke tests in Step 11.

---

## Step 7 — Set up Cloudflare R2 (file uploads)

You need this for product images, payment proofs, dispute evidence, KYC docs.

1. Sign in to <https://dash.cloudflare.com>.
2. Sidebar → **R2 Object Storage** → if first time, click **Purchase** (it's free up to 10 GB; card required but not charged).
3. **Create bucket** → name it `stockdsale-files` → location **Auto** → **Create**.
4. Open the bucket → **Settings** tab → **Custom Domains** → **Connect Domain**. Pick a subdomain like `files.stockdsale.com`. Cloudflare adds the DNS record automatically if your domain is on Cloudflare. (If not, add the CNAME they show you at your DNS host.)
5. Back to the **Overview** tab → top-right **Manage R2 API Tokens**.
6. **Create API token** → name it `stockd-app` → permissions: **Object Read & Write** → bucket: `stockdsale-files` → TTL: forever (or 1 year) → **Create**.
7. You will see one screen with **Access Key ID**, **Secret Access Key**, and **Account ID**. Copy all three NOW — you can't see the secret again.

Now update `.env.local`:

```
R2_ACCOUNT_ID=...your account id...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=stockdsale-files
R2_PUBLIC_BASE=https://files.stockdsale.com
```

> If `R2_PUBLIC_BASE` is wrong/missing, **public product images won't render**. Make sure the custom domain works by visiting it directly in the browser (it should return a Cloudflare error page, not a DNS error).

Restart `npm run dev` after saving env changes.

---

## Step 8 — Set up Resend email

1. Sign up at <https://resend.com>.
2. **Domains** → **Add Domain** → enter `stockdsale.com`.
3. Resend will show you **SPF**, **DKIM**, and (optionally) **DMARC** DNS records. Add each one at your domain registrar / Cloudflare DNS.
4. Wait 5-15 minutes, then click **Verify**.
5. **API Keys** → **Create API Key** → permissions: **Sending access**, domain: `stockdsale.com` → **Create** → copy the key (`re_...`).

In `.env.local`:

```
RESEND_API_KEY=re_xxx
EMAIL_FROM=Stockd <hello@stockdsale.com>     # use any address on your verified domain
ADMIN_EMAILS=you@example.com,another-admin@example.com
```

Restart `npm run dev`. Submit the waitlist form on `/waitlist/`. You should see the admin email arrive.

If you skip Resend, the app **still runs** — emails just log to the console (`dev_noop` rows in `email_log`). Fine for local testing, not fine for production beta.

---

## Step 9 — PayPal (optional, sandbox first)

You can skip this and run on **crypto only**. If you want PayPal:

### 9a. Sandbox first (mandatory)

1. <https://developer.paypal.com> → log in.
2. **Apps & Credentials** → **Sandbox** tab → **Create App** → name `stockd-sandbox` → **Create**.
3. Copy **Client ID** and **Secret** → save.
4. **Webhooks** (still in Sandbox) → **Add Webhook** → URL: `https://YOUR-DOMAIN/api/webhooks/paypal` (use your future Vercel URL or a tunnel like ngrok for local). Events to subscribe: `PAYMENT.CAPTURE.COMPLETED`, `CHECKOUT.ORDER.APPROVED`. Save.
5. Copy the **Webhook ID** Resend shows.

In `.env.local`:

```
PAYPAL_CLIENT_ID=...
PAYPAL_SECRET=...
PAYPAL_WEBHOOK_ID=...
PAYPAL_MODE=sandbox
```

Then in the app at `/dashboard/admin/settings/` toggle **Enable PayPal at checkout** = on.

### 9b. Live mode (only after end-to-end sandbox test)

Repeat 9a but in the **Live** tab. Set `PAYPAL_MODE=live` and swap the keys. Don't even think about live until you've run at least one full sandbox order without errors.

---

## Step 10 — Deploy to Vercel

Vercel is the easy path. Cloudflare Pages is possible via `@cloudflare/next-on-pages` but adds friction — start with Vercel.

### 10a. Push to GitHub

```bash
cd ~/stockd
git init
git add .
git commit -m "Stockd v0.5 beta"
# create a repo at github.com/new (private is fine), then:
git remote add origin git@github.com:YOUR-USER/stockdsale.git
git branch -M main
git push -u origin main
```

### 10b. Import to Vercel

1. <https://vercel.com/new> → import the repo.
2. Framework: **Next.js** (auto-detected).
3. **Install command:** override to `npm install --legacy-peer-deps`.
4. **Build command:** leave as `npm run build`.
5. **Environment variables** → click **Add** and add **every** key from your `.env.local`:
   - `DATABASE_URL`
   - `BETTER_AUTH_SECRET`
   - `BETTER_AUTH_URL=https://YOUR-DOMAIN.vercel.app` *(swap when custom domain is on)*
   - `NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN.vercel.app`
   - `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_EMAILS`
   - `CRON_SECRET`
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BASE`
   - `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_MODE` *(only if using PayPal)*
6. Click **Deploy**. First build runs ~2-3 minutes.

### 10c. Custom domain (stockdsale.com)

1. Vercel project → **Settings → Domains** → **Add**.
2. Add `stockdsale.com` and `www.stockdsale.com`.
3. Update DNS at your domain registrar:
   - Apex `stockdsale.com`: A record → `76.76.21.21`.
   - `www.stockdsale.com`: CNAME → `cname.vercel-dns.com`.
4. Wait 5-30 min for DNS + SSL.

Once the custom domain is live, **update env vars** in Vercel:

```
NEXT_PUBLIC_SITE_URL=https://stockdsale.com
BETTER_AUTH_URL=https://stockdsale.com
```

Click **Redeploy** so the change takes effect.

### 10d. Confirm the cron is registered

Vercel project → **Settings → Cron Jobs** → you should see `/api/cron/release-funds` scheduled `0 * * * *` (every hour). It's already in `vercel.json`. Vercel sends `Authorization: Bearer <CRON_SECRET>`, and the route checks it.

---

## Step 11 — Smoke-test every critical flow

**Do not announce launch until every box below is green.** Do this with a test buyer and test seller — fake accounts you control.

### 11.1 Auth + roles

- [ ] `/sign-up/` creates a buyer account.
- [ ] `/sign-in/` works.
- [ ] After admin promotes the seller via SQL `UPDATE users SET role='seller' WHERE email='seller@test.com';`, the seller sees Seller links in the dashboard.

### 11.2 Admin setup

- [ ] `/dashboard/admin/settings/` — set fees (e.g. 10% commission, 5%+$0.30 buyer fee) → save → live preview updates.
- [ ] `/dashboard/admin/categories/` — add at least 5 categories.
- [ ] `/dashboard/admin/crypto-wallets/` — add one active wallet (e.g. USDT TRC20 with **your own wallet address**).

### 11.3 Seller flow

- [ ] Sign in as seller → `/dashboard/seller/` → create storefront name.
- [ ] `/dashboard/seller/verification/` → submit KYC form (any test data + 1 dummy doc).
- [ ] Switch to admin → `/dashboard/admin/sellers/` → **Approve** the seller.
- [ ] As seller, `/dashboard/seller/products/new/` → submit a $5 test product. Status = `review`.
- [ ] Admin → `/dashboard/admin/products/` → **Approve**. Product goes live.
- [ ] Visit `/p/<slug>/` — product page renders with schema.org JSON-LD.

### 11.4 Buyer crypto checkout

- [ ] Sign in as buyer (different account).
- [ ] Open the test product → **Buy now** → `/p/<slug>/checkout/`.
- [ ] Pick the crypto wallet → redirected to `/orders/<id>/pay/crypto/?cp=...`.
- [ ] QR code shows; address copyable; expected amount displayed.
- [ ] Buyer submits a fake txhash + screenshot URL → page shows `awaiting_review`.
- [ ] Admin → `/dashboard/admin/crypto-payments/` → **Verify** the payment.
- [ ] Buyer sees order status flip to `paid` → `delivered`.
- [ ] Buyer receives `payment_approved` + `product_delivered` emails (check Resend dashboard).

### 11.5 Hold-to-available + payout

- [ ] In Neon, check `seller_ledger` — one `sale_pending` row with `availableAt` set to "now + hold period".
- [ ] For test purposes, run the manual button: admin → `/dashboard/admin/payouts/` → **Run release-funds now**. (Note: the row will still be `availableAt > now` unless you set hold to 0 in settings first.)
- [ ] Temporarily set **Hold period = 0** in admin settings → click **Run release-funds now** → ledger gets a `sale_available` row and `seller_balances.availableCents` updates.
- [ ] As seller → `/dashboard/seller/payouts/` → request payout → fill amount + method + destination.
- [ ] Admin → `/dashboard/admin/payouts/` → **Approve** → then **Mark paid** with a fake txid.
- [ ] Seller sees status `paid`, balance updates.

### 11.6 Disputes

- [ ] As buyer, on a paid order → **Open dispute** → fill reason + description.
- [ ] Admin → `/dashboard/admin/disputes/` → opens thread → posts a message.
- [ ] Admin → choose `resolved_buyer` → set refund cents → submit → ledger reversal row appears → seller balance decremented.

### 11.7 File upload

- [ ] On seller verification page, try uploading a test image (<5 MB).
- [ ] Browser → R2 PUT succeeds → URL shows up in the form → submit form.
- [ ] In Cloudflare R2 dashboard, confirm the object is in the `stockdsale-files` bucket.

### 11.8 PayPal (only if enabled)

- [ ] Buyer chooses **Pay with PayPal** at checkout.
- [ ] Redirected to PayPal sandbox → log in with a sandbox personal account → approve.
- [ ] Redirected back to `/orders/<id>/pay/paypal/return/?token=...` → captures → order paid.
- [ ] Buyer sees `paid`, seller ledger updated.

If any box fails, **stop and fix it before next step**. Do not soft-launch with broken flows.

---

## What you must NEVER skip

1. Backups: enable **Neon Point-in-Time Recovery** (free tier has 7 days of branch history). Take a snapshot before any schema change.
2. Logs: open **Vercel → Logs** in a tab during your first real transactions.
3. Audit: read `audit_log` table after the first day. Anything unexpected → freeze and investigate.
4. Reserve: do not pay sellers from money you haven't received. Hold at least 3% of revenue against chargebacks.
5. Refunds: when admin resolves a dispute with a refund, **also push the actual money out** via PayPal/Binance/your wallet manually. The system writes the ledger; it does not yet move funds.
6. Crypto on-chain: always confirm a buyer's txhash on the actual block explorer (e.g. <https://tronscan.org> for TRC20) before clicking **Verify** in admin.

---

## When something goes wrong

- **Build fails on Vercel** → check `Install Command = npm install --legacy-peer-deps`.
- **`relation "..." does not exist`** → you forgot `npm run db:push`. Run it locally with the production `DATABASE_URL`.
- **Emails not arriving** → Resend → **Logs** tab. Either the domain isn't verified or the API key is wrong.
- **R2 uploads fail** → presigned URL returns 403: the API token doesn't have **Object Write** on the bucket. Recreate.
- **PayPal returns "INVALID_RESOURCE_ID"** → you mixed sandbox/live keys.
- **Cron never runs** → Vercel → Cron Jobs → check it's listed. Free plan has limits; promote to Pro if you need sub-hour granularity.

---

## When can I say "launched"?

Only after **all** of these are true:

- All 11.x boxes above are green.
- You ran at least 20 real transactions through the system.
- You manually pushed refunds out at least once and they reconciled correctly.
- Backups are configured.
- Rate limiting is added (currently missing — wire Upstash before you turn on signup ads).
- A virus scanner is wired on R2 uploads (still missing).
- You've added monitoring (Sentry + uptime check).

Until then, the answer is: **beta, invite-only, with manual admin review on every payment**.
