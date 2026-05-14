/**
 * Run schema push via @neondatabase/serverless (HTTP — no port 5432 needed).
 * Usage: DATABASE_URL="..." node scripts/migrate-neon-http.mjs
 */
import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) { console.error("DATABASE_URL not set"); process.exit(1); }

const sql = neon(DATABASE_URL);

const statements = [
  // extensions (already created, IF NOT EXISTS is safe)
  `CREATE EXTENSION IF NOT EXISTS pgcrypto`,
  `CREATE EXTENSION IF NOT EXISTS citext`,

  // users
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email CITEXT NOT NULL UNIQUE,
    email_verified BOOLEAN NOT NULL DEFAULT false,
    name TEXT NOT NULL,
    image TEXT,
    handle CITEXT NOT NULL UNIQUE,
    country TEXT,
    locale TEXT DEFAULT 'en',
    role TEXT NOT NULL DEFAULT 'buyer',
    is_banned BOOLEAN NOT NULL DEFAULT false,
    banned_reason TEXT,
    loyalty_points INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_login_at TIMESTAMPTZ
  )`,

  // sessions
  `CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // accounts
  `CREATE TABLE IF NOT EXISTS accounts (
    id TEXT PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    account_id TEXT NOT NULL,
    provider_id TEXT NOT NULL,
    password TEXT,
    access_token TEXT,
    refresh_token TEXT,
    id_token TEXT,
    access_token_expires_at TIMESTAMPTZ,
    refresh_token_expires_at TIMESTAMPTZ,
    scope TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // verifications
  `CREATE TABLE IF NOT EXISTS verifications (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    value TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
  )`,

  // sellers
  `CREATE TABLE IF NOT EXISTS sellers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    storefront_name TEXT NOT NULL,
    storefront_slug CITEXT NOT NULL UNIQUE,
    bio TEXT,
    banner_url TEXT,
    website_url TEXT,
    social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
    tier SMALLINT NOT NULL DEFAULT 0,
    kyc_status TEXT NOT NULL DEFAULT 'none',
    kyc_provider_ref TEXT,
    legal_name TEXT,
    business_name TEXT,
    kyc_country TEXT,
    kyc_email CITEXT,
    kyc_payout_method TEXT,
    kyc_payout_address TEXT,
    kyc_social_url TEXT,
    kyc_proof_source TEXT,
    kyc_submitted_at TIMESTAMPTZ,
    kyc_reviewed_at TIMESTAMPTZ,
    kyc_reviewed_by UUID,
    kyc_admin_note TEXT,
    stripe_account_id TEXT,
    paypal_email CITEXT,
    payout_method TEXT DEFAULT 'stripe',
    payout_currency TEXT DEFAULT 'USD',
    rating_avg NUMERIC(3,2) NOT NULL DEFAULT 0,
    rating_count INTEGER NOT NULL DEFAULT 0,
    trust_score NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    total_gmv_cents BIGINT NOT NULL DEFAULT 0,
    is_pro BOOLEAN NOT NULL DEFAULT false,
    is_studio BOOLEAN NOT NULL DEFAULT false,
    pro_renews_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS sellers_tier_idx ON sellers(tier)`,
  `CREATE INDEX IF NOT EXISTS sellers_trust_idx ON sellers(trust_score)`,

  // categories
  `CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID,
    slug CITEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    emoji TEXT,
    icon_url TEXT,
    position INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    requires_vendor_auth BOOLEAN NOT NULL DEFAULT false,
    meta_title TEXT,
    meta_desc TEXT,
    landing_md TEXT
  )`,

  // products
  `CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID REFERENCES sellers(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id),
    subcategory_id UUID,
    type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft',
    rejection_reason TEXT,
    moderation_flag TEXT,
    slug CITEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT,
    description_md TEXT NOT NULL,
    cover_url TEXT,
    gallery_urls TEXT[] NOT NULL DEFAULT '{}',
    price_cents BIGINT NOT NULL,
    compare_at_cents BIGINT,
    currency TEXT NOT NULL DEFAULT 'USD',
    inventory INTEGER,
    delivery_mode TEXT NOT NULL DEFAULT 'file',
    delivery_url TEXT,
    delivery_time_minutes INTEGER NOT NULL DEFAULT 0,
    delivery_instructions TEXT,
    seller_notes TEXT,
    warranty_days INTEGER NOT NULL DEFAULT 0,
    warranty_terms TEXT,
    refund_policy_md TEXT,
    source_type TEXT,
    source_attestation TEXT,
    language TEXT DEFAULT 'en',
    region TEXT DEFAULT 'global',
    brand_name TEXT,
    meta_title TEXT,
    meta_desc TEXT,
    faq JSONB NOT NULL DEFAULT '[]'::jsonb,
    tags TEXT[] NOT NULL DEFAULT '{}',
    is_featured BOOLEAN NOT NULL DEFAULT false,
    rating_avg NUMERIC(3,2) NOT NULL DEFAULT 0,
    rating_count INTEGER NOT NULL DEFAULT 0,
    sales_count INTEGER NOT NULL DEFAULT 0,
    views_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    submitted_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id),
    published_at TIMESTAMPTZ
  )`,
  `CREATE INDEX IF NOT EXISTS products_status_idx ON products(status)`,
  `CREATE INDEX IF NOT EXISTS products_seller_idx ON products(seller_id)`,
  `CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS products_slug_uniq ON products(slug)`,

  // orders
  `CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id UUID NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'pending',
    subtotal_cents BIGINT NOT NULL,
    discount_cents BIGINT NOT NULL DEFAULT 0,
    fee_cents BIGINT NOT NULL DEFAULT 0,
    total_cents BIGINT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    payment_provider TEXT,
    payment_ref TEXT,
    buyer_ip INET,
    buyer_country TEXT,
    buyer_ua TEXT,
    risk_score NUMERIC(5,2),
    referral_code TEXT,
    coupon_code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    released_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ
  )`,
  `CREATE INDEX IF NOT EXISTS orders_buyer_idx ON orders(buyer_id)`,
  `CREATE INDEX IF NOT EXISTS orders_status_idx ON orders(status)`,
  `CREATE INDEX IF NOT EXISTS orders_created_idx ON orders(created_at)`,

  // order_items
  `CREATE TABLE IF NOT EXISTS order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    seller_id UUID REFERENCES sellers(id),
    quantity INTEGER NOT NULL DEFAULT 1,
    unit_price_cents BIGINT NOT NULL,
    commission_bps INTEGER NOT NULL,
    commission_cents BIGINT NOT NULL,
    seller_net_cents BIGINT NOT NULL,
    delivered_at TIMESTAMPTZ,
    delivery_payload JSONB
  )`,

  // deliveries
  `CREATE TABLE IF NOT EXISTS deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    payload JSONB NOT NULL,
    download_token TEXT UNIQUE,
    expires_at TIMESTAMPTZ,
    download_count INTEGER NOT NULL DEFAULT 0,
    max_downloads INTEGER DEFAULT 5,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS deliveries_token_idx ON deliveries(download_token)`,

  // payments
  `CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    provider TEXT NOT NULL,
    provider_ref TEXT NOT NULL,
    amount_cents BIGINT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    status TEXT NOT NULL,
    raw_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // payouts
  `CREATE TABLE IF NOT EXISTS payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    amount_cents BIGINT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    method TEXT NOT NULL,
    provider_ref TEXT,
    status TEXT NOT NULL DEFAULT 'pending',
    failure_reason TEXT,
    initiated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
  )`,

  // disputes
  `CREATE TABLE IF NOT EXISTS disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    opened_by UUID NOT NULL REFERENCES users(id),
    against_user_id UUID REFERENCES users(id),
    reason TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    resolution TEXT,
    refund_cents BIGINT NOT NULL DEFAULT 0,
    evidence_urls TEXT[] NOT NULL DEFAULT '{}',
    first_response_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS disputes_status_idx ON disputes(status)`,
  `CREATE INDEX IF NOT EXISTS disputes_order_idx ON disputes(order_id)`,

  // reviews
  `CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    order_item_id UUID NOT NULL UNIQUE REFERENCES order_items(id) ON DELETE CASCADE,
    buyer_id UUID NOT NULL REFERENCES users(id),
    rating SMALLINT NOT NULL,
    title TEXT,
    body TEXT,
    is_visible BOOLEAN NOT NULL DEFAULT true,
    is_flagged BOOLEAN NOT NULL DEFAULT false,
    flag_reason TEXT,
    helpful_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews(product_id)`,

  // waitlist_signups
  `CREATE TABLE IF NOT EXISTS waitlist_signups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email CITEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'waitlist',
    ip INET,
    ua TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // contact_messages
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT,
    email CITEXT NOT NULL,
    message TEXT NOT NULL,
    ip INET,
    ua TEXT,
    is_resolved BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // seller_applications
  `CREATE TABLE IF NOT EXISTS seller_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    name TEXT,
    email CITEXT NOT NULL,
    pitch TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    decided_by UUID REFERENCES users(id),
    decided_at TIMESTAMPTZ,
    ip INET,
    ua TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // audit_log
  `CREATE TABLE IF NOT EXISTS audit_log (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    actor_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    target_type TEXT,
    target_id UUID,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    ip INET,
    ua TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS audit_actor_idx ON audit_log(actor_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS audit_target_idx ON audit_log(target_type, target_id)`,

  // webhook_events
  `CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider TEXT NOT NULL,
    external_id TEXT NOT NULL,
    type TEXT NOT NULL,
    payload JSONB NOT NULL,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS webhook_events_provider_external_uniq ON webhook_events(provider, external_id)`,

  // admin_settings
  `CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by UUID REFERENCES users(id)
  )`,

  // crypto_wallets
  `CREATE TABLE IF NOT EXISTS crypto_wallets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    label TEXT NOT NULL,
    currency TEXT NOT NULL,
    network TEXT NOT NULL,
    address TEXT NOT NULL,
    qr_url TEXT,
    min_amount_cents BIGINT NOT NULL DEFAULT 100,
    expiry_minutes INTEGER NOT NULL DEFAULT 45,
    network_fee_note TEXT,
    confirmation_instructions TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS crypto_wallets_active_idx ON crypto_wallets(is_active)`,

  // crypto_payments
  `CREATE TABLE IF NOT EXISTS crypto_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    wallet_id UUID NOT NULL REFERENCES crypto_wallets(id),
    currency TEXT NOT NULL,
    network TEXT NOT NULL,
    address TEXT NOT NULL,
    fiat_amount_cents BIGINT NOT NULL,
    fiat_currency TEXT NOT NULL DEFAULT 'USD',
    crypto_amount NUMERIC(30,12),
    rate_snapshot NUMERIC(20,8),
    rate_source TEXT,
    tx_hash TEXT,
    proof_url TEXT,
    buyer_note TEXT,
    status TEXT NOT NULL DEFAULT 'awaiting_payment',
    admin_note TEXT,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS crypto_payments_order_idx ON crypto_payments(order_id)`,
  `CREATE INDEX IF NOT EXISTS crypto_payments_status_idx ON crypto_payments(status)`,

  // seller_ledger
  `CREATE TABLE IF NOT EXISTS seller_ledger (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id),
    type TEXT NOT NULL,
    amount_cents BIGINT NOT NULL,
    description TEXT,
    available_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS seller_ledger_seller_idx ON seller_ledger(seller_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS seller_ledger_type_idx ON seller_ledger(type)`,

  // seller_balances
  `CREATE TABLE IF NOT EXISTS seller_balances (
    seller_id UUID PRIMARY KEY REFERENCES sellers(id) ON DELETE CASCADE,
    pending_cents BIGINT NOT NULL DEFAULT 0,
    available_cents BIGINT NOT NULL DEFAULT 0,
    lifetime_paid_cents BIGINT NOT NULL DEFAULT 0,
    lifetime_earned_cents BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // payout_requests
  `CREATE TABLE IF NOT EXISTS payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    amount_cents BIGINT NOT NULL,
    method TEXT NOT NULL,
    destination TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    txid TEXT,
    admin_note TEXT,
    decided_by UUID REFERENCES users(id),
    decided_at TIMESTAMPTZ,
    paid_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS payout_requests_seller_idx ON payout_requests(seller_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS payout_requests_status_idx ON payout_requests(status)`,

  // dispute_messages
  `CREATE TABLE IF NOT EXISTS dispute_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dispute_id UUID NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id),
    body TEXT NOT NULL,
    attachments TEXT[] NOT NULL DEFAULT '{}',
    is_internal BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS dispute_messages_dispute_idx ON dispute_messages(dispute_id, created_at)`,

  // delivery_log
  `CREATE TABLE IF NOT EXISTS delivery_log (
    id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    order_item_id UUID NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id),
    action TEXT NOT NULL,
    payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS delivery_log_item_idx ON delivery_log(order_item_id, created_at)`,

  // notifications
  `CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    href TEXT,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS notifications_user_idx ON notifications(user_id, created_at)`,

  // kyc_documents
  `CREATE TABLE IF NOT EXISTS kyc_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    url TEXT NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,

  // email_log
  `CREATE TABLE IF NOT EXISTS email_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "to" CITEXT NOT NULL,
    subject TEXT NOT NULL,
    template TEXT NOT NULL,
    status TEXT NOT NULL,
    provider_ref TEXT,
    error_message TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS email_log_template_idx ON email_log(template, created_at)`,

  // paypal_payments
  `CREATE TABLE IF NOT EXISTS paypal_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    provider_order_id TEXT NOT NULL UNIQUE,
    capture_id TEXT,
    fiat_amount_cents BIGINT NOT NULL,
    fiat_currency TEXT NOT NULL DEFAULT 'USD',
    status TEXT NOT NULL DEFAULT 'created',
    raw_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS paypal_payments_order_idx ON paypal_payments(order_id)`,
];

console.log(`Running ${statements.length} statements...`);
let ok = 0, fail = 0;
for (const stmt of statements) {
  const label = stmt.trim().split("\n")[0].slice(0, 60);
  try {
    await sql.query(stmt);
    console.log(`  ✓ ${label}`);
    ok++;
  } catch (e) {
    console.error(`  ✗ ${label}\n    ${e.message}`);
    fail++;
  }
}
console.log(`\nDone: ${ok} ok, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);
