# AUDIT — v0.3 → v0.4 (premium marketplace)

## v0.3 status (recap)

✅ Done already:
- Dynamic Next 14 app, BetterAuth, Drizzle Postgres, Resend
- Buyer/seller/admin role system + middleware
- Seller product submission → admin approval workflow
- Approved products auto-render on /p/[slug]/ with full schema.org
- Sample data fallback for SEO surface
- Forms (waitlist/contact/seller-app) → DB + admin email
- Binance Pay V2 integration (signed, idempotent webhook)
- PayPal stub (501) — off by default

❌ Missing for "real marketplace":
- Admin-controlled fees (commission %, buyer service fee)
- Admin-controlled crypto wallets (multi-network, manual verify flow)
- PayPal merchant settings UI (toggle + creds)
- Settlement period / hold-then-release ledger
- Seller balance, payout requests, payout approval
- Dispute UI (buyer opens, seller responds, admin decides)
- Categories CRUD by admin (currently seed-only)
- Subcategories
- Expanded product fields (delivery type/time, warranty, source attestation)
- Apple-style premium UI (current is functional but plain)

## v0.4 plan — what this commit ships

✅ New (real, not theory):
1. **Schema (Drizzle)**: `admin_settings` (key/value), `crypto_wallets`, `crypto_payments`, `payout_requests`, `seller_ledger`, `notifications`, `delivery_log`. Extended `categories` with `parent_id` + icon. Extended `products` with `delivery_time`, `warranty_terms`, `source_type`, `source_attestation`, `subcategory_id`, `language`, `region`.
2. **Settings + fees libs**: read/write key-value admin settings; pricing math (`computeFees()` returns `{platformCommission, buyerServiceFee, sellerNet, buyerTotal}`).
3. **Admin pages**: `/dashboard/admin/settings/`, `/categories/`, `/crypto-wallets/`, `/crypto-payments/`, `/payouts/`.
4. **Crypto checkout flow** (manual verify): method picker → wallet/QR/expected-amount page → buyer uploads txhash + screenshot → admin verifies → order paid → ledger entry.
5. **Expanded seller product form**: every field listed in the v0.4 brief.
6. **Seller balance + payout request UI**: pending/available/total earned, "Request payout" form with method picker.
7. **Dispute foundation**: order page exposes "Open dispute"; admin queue resolves.
8. **Apple-style UI pass**: globals.css refined (San Francisco font stack, generous spacing, soft gradients, glass cards), homepage hero rewritten, product card refined, checkout redesigned.

⚠️ Mocked / clearly labeled:
- **Real-time crypto rate**: snapshot pulled from a single public endpoint at order create. Not exchange-grade. Comment in code says so.
- **QR code**: rendered via `api.qrserver.com` URL (no extra deps). Replace with self-hosted QR if data sensitivity matters.
- **PayPal**: settings UI ships, but webhook + checkout creation routes still stubbed (501) until `PAYPAL_CLIENT_ID` + secret + webhook verification implemented.
- **Image upload**: still URL-only (no R2/S3 wiring). Sellers paste image URLs.
- **Seller payout method execution**: admin marks "paid" manually with txid. No automated transfer.
- **Auto-detect crypto payment by chain explorer**: not wired. Admin verifies manually.

❌ Still TODO before public launch:
- KYC tier system (schema exists, UI doesn't)
- Auto-detect blockchain confirmations
- File upload (R2 + virus scan)
- Real Stripe integration
- Search index (Meilisearch)
- Rate limiting (Upstash) + Cloudflare Turnstile on forms
- Email templates (transactional library beyond the basic helper)
- Test suite

## Files touched in this commit

See `CHANGES_v0.4.md`.
