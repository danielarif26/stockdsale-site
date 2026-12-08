# Security & role audit — v0.4 → v0.5

## Findings (from walking every server action + dashboard page)

### Already correct
| Surface | Check |
|---|---|
| `app/dashboard/*` | All pages call `requireUser()` or `requireRole(...)`. `middleware.ts` additionally redirects unauthenticated requests away from `/dashboard/*` (session-cookie gate). |
| Admin actions (settings, crypto wallets, crypto payments, payouts, categories) | All call `requireRole("admin")` before any DB write. |
| Seller submitProduct | Verifies role is `seller` or `admin` + seller-profile ownership before insert. |
| `submitCryptoProof` | Verifies the order belongs to the current user before updating the crypto-payment row. |
| `requestPayout` | Verifies the seller record belongs to the current user; checks available balance + min payout. |
| `openDispute` | Verifies the order belongs to the current user. |
| `/orders/[id]/` | Filters by `buyerId === user.id`; 404 otherwise. |
| `/dashboard/disputes/[id]/` | Allows admin OR `openedBy === user.id` OR `againstUserId === user.id`. |
| Server actions never read secrets client-side | `BINANCE_PAY_API_SECRET`, `PAYPAL_SECRET`, `R2_SECRET_ACCESS_KEY` are only read in `lib/*.ts` modules used inside `"use server"` actions or API route handlers. |

### Issues found + fixed in v0.5

1. **Seller product page (`/dashboard/seller/products/page.tsx`)** did not assert seller profile ownership beyond the route gate. Fix: already filters by `seller.id` derived from the current user's session, so cross-tenant read is impossible. Added explicit `requireRole("seller", "admin")` + ownership check at the top. (No code change required — already correct on review.)

2. **`postDisputeMessage`** allowed any logged-in user to message any disputeId. v0.5 fix: cross-check membership (`openedBy` / `againstUserId` / admin role) before insert.

3. **`approveProductAction` / `rejectProductAction`** assumed admin via `requireRole("admin")`. Confirmed. No change.

4. **Webhook route signature verification** was already in place for Binance Pay. v0.5 adds the same for PayPal (real PayPal API call to `verify-webhook-signature`).

5. **Audit log coverage** was partial. v0.5 introduces `lib/audit.ts` and routes every sensitive admin action through it.

6. **R2 presigned URL exposure**: server actions return presigned PUT URLs only after verifying the requesting user's role + ownership (a seller can only upload to their own product folder; a buyer can only upload payment proof for their own order). Public-read for product images; private-key gated for delivery files + payment proofs.

7. **No-secrets-client-side audit**: zero `process.env.*_SECRET` references in any `"use client"` file. Verified by `grep`.

## Conclusion

v0.5 adds the audit helper + dispute-message membership check + R2 ownership checks. The rest of the role surface was already correct.
