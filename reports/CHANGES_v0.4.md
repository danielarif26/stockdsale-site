# CHANGES — v0.3 → v0.4 (premium marketplace foundation)

**TypeScript:** 0 errors. **Lint:** 0 errors / 0 warnings.

## New files (24)

### Schema
- `db/schema.ts` *modified* — added: `admin_settings`, `crypto_wallets`, `crypto_payments`, `seller_ledger`, `seller_balances` (extended), `payout_requests`, `dispute_messages`, `delivery_log`, `notifications`. Extended `categories` (parent_id, emoji, landing_md). Extended `products` with `subcategoryId`, `deliveryTimeMinutes`, `warrantyDays`, `warrantyTerms`, `refundPolicyMd`, `sourceType`, `sourceAttestation`, `language`, `region`, `brandName`, `moderationFlag`, more delivery modes, more types (game_key, game_topup), more statuses (suspended).

### Libs
- `lib/settings.ts` — read/write admin key/value bag with typed defaults (`getFeeSettings`, `getPayoutSettings`, `getPayPalSettings`).
- `lib/fees.ts` — `computeFees(subtotal, settings)` → breakdown { subtotal, buyer fee, buyer total, commission, seller net, platform revenue }.

### Actions
- `lib/actions/admin-settings.ts` — saveFee / savePayout / savePayPal.
- `lib/actions/crypto-wallets.ts` — create / toggle / delete.
- `lib/actions/crypto-payments.ts` — buyer submitProof + admin decide (verified, rejected, underpaid, overpaid, expired). On verify: order paid, payments row written, seller ledger entries (with hold period), aggregated balance updated, buyer notified.
- `lib/actions/payouts.ts` — seller requestPayout + admin decide (approve / reject / mark_paid). Mark-paid moves available → lifetime_paid + creates ledger entry.
- `lib/actions/categories.ts` — upsert / delete.
- `lib/actions/disputes.ts` — openDispute (buyer) + postDisputeMessage + resolveDispute (admin).
- `lib/actions/checkout-crypto.ts` — `startCryptoCheckout`. Loads live product, computes fees, creates `orders` + `order_items`, snapshots crypto rate from CoinGecko (best-effort), writes `crypto_payments` row, redirects to pay page.

### Buyer pages
- `app/p/[slug]/checkout/page.tsx` — Apple-style checkout page. Lists active crypto wallets, shows fee breakdown sidebar. PayPal block appears only when admin enables it.
- `app/orders/[id]/pay/crypto/page.tsx` — wallet address + QR + expected amount + expiry + tx-hash submission form.
- `components/copy-button.tsx` — client island for the copy-address button.

### Seller pages
- `app/dashboard/seller/payouts/page.tsx` — wallet (available/pending/lifetime), payout request form, history, recent ledger.

### Admin pages
- `app/dashboard/admin/settings/page.tsx` — fees, payouts, PayPal toggle. Live fee calculator.
- `app/dashboard/admin/categories/page.tsx` — CRUD with parent/sub support.
- `app/dashboard/admin/crypto-wallets/page.tsx` — CRUD + active toggle.
- `app/dashboard/admin/crypto-payments/page.tsx` — moderation queue with verify/reject + admin note.
- `app/dashboard/admin/payouts/page.tsx` — approve/reject/mark-paid queue.
- `app/dashboard/admin/disputes/page.tsx` — list of disputes.
- `app/dashboard/disputes/[id]/page.tsx` — dispute thread (buyer/seller chat + admin resolve panel).

### Docs
- `AUDIT_v0.4.md` — what's done vs stubbed vs TODO.
- `CHANGES_v0.4.md` (this file).

## Modified files

- `lib/actions/products.ts` — expanded `submitSchema` with category, subcategory, delivery time/instructions, warranty days/terms, refund policy, language, region, brand, source type + attestation + legal-confirm checkbox.
- `components/submit-product-form.tsx` — full Apple-style multi-section form with all the new fields. Receives categories list from server.
- `app/dashboard/seller/products/new/page.tsx` — loads active categories from DB and passes to the form.
- `components/buy-button.tsx` — now routes to `/p/[slug]/checkout/` instead of starting Binance Pay directly.
- `app/orders/[id]/page.tsx` — banner for awaiting/paid/dispute states. "Open dispute" `<details>` block for paid orders. Continue-payment link when crypto payment is awaiting submission.
- `components/dashboard-nav.tsx` — full admin link tree (Settings, Categories, Crypto wallets, Crypto payments, Payouts, Disputes, Apps, Contacts) + seller payouts link.
- `components/header.tsx`, `app/page.tsx`, `components/product-card.tsx`, `app/globals.css` — Apple-style design pass: SF font stack, generous spacing, soft radial-gradient hero, glass-morphism on chips/cards, refined shadows, larger headings with tighter tracking, gradient brand text accent, "Protected" badge on every product card.

## Stubs / explicit TODOs (do NOT call this launched)

- **PayPal**: settings UI ships; webhook handler at `/api/webhooks/paypal` still returns 501. `startPaypalCheckout` not built.
- **Auto-detect crypto on-chain**: not wired. Admin verifies manually from buyer-submitted txhash + screenshot.
- **File / image upload**: still URL fields. R2 wiring TODO.
- **Real refund / chargeback flow** in `resolveDispute`: writes status + audit only. Ledger reversal hooks TODO.
- **KYC**: schema present, UI not built.

## Production setup checklist

```bash
# Re-push schema (new tables)
DATABASE_URL=... npm run db:push

# Seed first admin
psql "$DATABASE_URL" -c "UPDATE users SET role='admin' WHERE email='you@email.com';"

# Configure platform via UI
# 1. /dashboard/admin/settings/      — set fees, payout config, PayPal toggle
# 2. /dashboard/admin/crypto-wallets/ — add at least one wallet
# 3. /dashboard/admin/categories/    — add categories (replaces seed fallback)
```
