/**
 * Manual migration script — bypasses drizzle-kit (which has a BigInt bug on 0.31.4).
 * Run: DATABASE_URL=... npx tsx scripts/migrate-manual.ts
 */
import { neon } from "@neondatabase/serverless";

const DDL = `
-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- USERS
CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" citext NOT NULL UNIQUE,
  "email_verified" boolean NOT NULL DEFAULT false,
  "name" text NOT NULL,
  "image" text,
  "handle" citext NOT NULL UNIQUE,
  "country" text,
  "locale" text DEFAULT 'en',
  "role" text NOT NULL DEFAULT 'buyer',
  "is_banned" boolean NOT NULL DEFAULT false,
  "banned_reason" text,
  "loyalty_points" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "last_login_at" timestamptz
);

-- SESSIONS
CREATE TABLE IF NOT EXISTS "sessions" (
  "id" text PRIMARY KEY,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "token" text NOT NULL UNIQUE,
  "expires_at" timestamptz NOT NULL,
  "ip_address" text,
  "user_agent" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- ACCOUNTS
CREATE TABLE IF NOT EXISTS "accounts" (
  "id" text PRIMARY KEY,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "password" text,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamptz,
  "refresh_token_expires_at" timestamptz,
  "scope" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- VERIFICATIONS
CREATE TABLE IF NOT EXISTS "verifications" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now()
);

-- SELLERS
CREATE TABLE IF NOT EXISTS "sellers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE,
  "storefront_name" text NOT NULL,
  "storefront_slug" citext NOT NULL UNIQUE,
  "bio" text,
  "banner_url" text,
  "website_url" text,
  "social_links" jsonb NOT NULL DEFAULT '{}',
  "tier" smallint NOT NULL DEFAULT 0,
  "kyc_status" text NOT NULL DEFAULT 'none',
  "kyc_provider_ref" text,
  "legal_name" text,
  "business_name" text,
  "kyc_country" text,
  "kyc_email" citext,
  "kyc_payout_method" text,
  "kyc_payout_address" text,
  "kyc_social_url" text,
  "kyc_proof_source" text,
  "kyc_submitted_at" timestamptz,
  "kyc_reviewed_at" timestamptz,
  "kyc_reviewed_by" uuid,
  "kyc_admin_note" text,
  "stripe_account_id" text,
  "paypal_email" citext,
  "payout_method" text DEFAULT 'stripe',
  "payout_currency" text DEFAULT 'USD',
  "rating_avg" numeric(3,2) NOT NULL DEFAULT 0,
  "rating_count" integer NOT NULL DEFAULT 0,
  "trust_score" numeric(5,2) NOT NULL DEFAULT 50.00,
  "total_gmv_cents" bigint NOT NULL DEFAULT 0,
  "is_pro" boolean NOT NULL DEFAULT false,
  "is_studio" boolean NOT NULL DEFAULT false,
  "pro_renews_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "sellers_tier_idx" ON "sellers"("tier");
CREATE INDEX IF NOT EXISTS "sellers_trust_idx" ON "sellers"("trust_score");

-- CATEGORIES
CREATE TABLE IF NOT EXISTS "categories" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "parent_id" uuid,
  "slug" citext NOT NULL UNIQUE,
  "name" text NOT NULL,
  "description" text,
  "emoji" text,
  "icon_url" text,
  "position" integer NOT NULL DEFAULT 0,
  "is_active" boolean NOT NULL DEFAULT true,
  "requires_vendor_auth" boolean NOT NULL DEFAULT false,
  "meta_title" text,
  "meta_desc" text,
  "landing_md" text
);

-- PRODUCTS
CREATE TABLE IF NOT EXISTS "products" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seller_id" uuid REFERENCES "sellers"("id") ON DELETE CASCADE,
  "category_id" uuid REFERENCES "categories"("id"),
  "subcategory_id" uuid,
  "type" text NOT NULL,
  "status" text NOT NULL DEFAULT 'draft',
  "rejection_reason" text,
  "moderation_flag" text,
  "slug" citext NOT NULL UNIQUE,
  "title" text NOT NULL,
  "subtitle" text,
  "description_md" text NOT NULL,
  "cover_url" text,
  "gallery_urls" text[] NOT NULL DEFAULT '{}',
  "price_cents" bigint NOT NULL,
  "compare_at_cents" bigint,
  "currency" text NOT NULL DEFAULT 'USD',
  "inventory" integer,
  "delivery_mode" text NOT NULL DEFAULT 'file',
  "delivery_url" text,
  "delivery_time_minutes" integer NOT NULL DEFAULT 0,
  "delivery_instructions" text,
  "seller_notes" text,
  "warranty_days" integer NOT NULL DEFAULT 0,
  "warranty_terms" text,
  "refund_policy_md" text,
  "source_type" text,
  "source_attestation" text,
  "language" text DEFAULT 'en',
  "region" text DEFAULT 'global',
  "brand_name" text,
  "meta_title" text,
  "meta_desc" text,
  "faq" jsonb NOT NULL DEFAULT '[]',
  "tags" text[] NOT NULL DEFAULT '{}',
  "is_featured" boolean NOT NULL DEFAULT false,
  "rating_avg" numeric(3,2) NOT NULL DEFAULT 0,
  "rating_count" integer NOT NULL DEFAULT 0,
  "sales_count" integer NOT NULL DEFAULT 0,
  "views_count" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "submitted_at" timestamptz,
  "approved_at" timestamptz,
  "approved_by" uuid REFERENCES "users"("id"),
  "published_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "products_status_idx" ON "products"("status");
CREATE INDEX IF NOT EXISTS "products_seller_idx" ON "products"("seller_id");
CREATE INDEX IF NOT EXISTS "products_category_idx" ON "products"("category_id");
CREATE UNIQUE INDEX IF NOT EXISTS "products_slug_uniq" ON "products"("slug");

-- ORDERS
CREATE TABLE IF NOT EXISTS "orders" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "buyer_id" uuid NOT NULL REFERENCES "users"("id"),
  "status" text NOT NULL DEFAULT 'pending',
  "subtotal_cents" bigint NOT NULL,
  "discount_cents" bigint NOT NULL DEFAULT 0,
  "fee_cents" bigint NOT NULL DEFAULT 0,
  "total_cents" bigint NOT NULL,
  "currency" text NOT NULL DEFAULT 'USD',
  "payment_provider" text,
  "payment_ref" text,
  "buyer_ip" inet,
  "buyer_country" text,
  "buyer_ua" text,
  "risk_score" numeric(5,2),
  "referral_code" text,
  "coupon_code" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "paid_at" timestamptz,
  "delivered_at" timestamptz,
  "released_at" timestamptz,
  "refunded_at" timestamptz
);
CREATE INDEX IF NOT EXISTS "orders_buyer_idx" ON "orders"("buyer_id");
CREATE INDEX IF NOT EXISTS "orders_status_idx" ON "orders"("status");
CREATE INDEX IF NOT EXISTS "orders_created_idx" ON "orders"("created_at");

-- ORDER ITEMS
CREATE TABLE IF NOT EXISTS "order_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "product_id" uuid NOT NULL REFERENCES "products"("id"),
  "seller_id" uuid REFERENCES "sellers"("id"),
  "quantity" integer NOT NULL DEFAULT 1,
  "unit_price_cents" bigint NOT NULL,
  "commission_bps" integer NOT NULL,
  "commission_cents" bigint NOT NULL,
  "seller_net_cents" bigint NOT NULL,
  "delivered_at" timestamptz,
  "delivery_payload" jsonb
);

-- DELIVERIES
CREATE TABLE IF NOT EXISTS "deliveries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_item_id" uuid NOT NULL REFERENCES "order_items"("id") ON DELETE CASCADE,
  "kind" text NOT NULL,
  "payload" jsonb NOT NULL,
  "download_token" text UNIQUE,
  "expires_at" timestamptz,
  "download_count" integer NOT NULL DEFAULT 0,
  "max_downloads" integer DEFAULT 5,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "deliveries_token_idx" ON "deliveries"("download_token");

-- PAYMENTS
CREATE TABLE IF NOT EXISTS "payments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "provider" text NOT NULL,
  "provider_ref" text NOT NULL,
  "amount_cents" bigint NOT NULL,
  "currency" text NOT NULL DEFAULT 'USD',
  "status" text NOT NULL,
  "raw_payload" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- PAYOUTS
CREATE TABLE IF NOT EXISTS "payouts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seller_id" uuid NOT NULL REFERENCES "sellers"("id") ON DELETE CASCADE,
  "amount_cents" bigint NOT NULL,
  "currency" text NOT NULL DEFAULT 'USD',
  "method" text NOT NULL,
  "provider_ref" text,
  "status" text NOT NULL DEFAULT 'pending',
  "failure_reason" text,
  "initiated_at" timestamptz NOT NULL DEFAULT now(),
  "completed_at" timestamptz
);

-- DISPUTES
CREATE TABLE IF NOT EXISTS "disputes" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id"),
  "opened_by" uuid NOT NULL REFERENCES "users"("id"),
  "against_user_id" uuid REFERENCES "users"("id"),
  "reason" text NOT NULL,
  "description" text NOT NULL,
  "status" text NOT NULL DEFAULT 'open',
  "resolution" text,
  "refund_cents" bigint NOT NULL DEFAULT 0,
  "evidence_urls" text[] NOT NULL DEFAULT '{}',
  "first_response_at" timestamptz,
  "resolved_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "disputes_status_idx" ON "disputes"("status");
CREATE INDEX IF NOT EXISTS "disputes_order_idx" ON "disputes"("order_id");

-- REVIEWS
CREATE TABLE IF NOT EXISTS "reviews" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "product_id" uuid NOT NULL REFERENCES "products"("id") ON DELETE CASCADE,
  "order_item_id" uuid NOT NULL UNIQUE REFERENCES "order_items"("id") ON DELETE CASCADE,
  "buyer_id" uuid NOT NULL REFERENCES "users"("id"),
  "rating" smallint NOT NULL,
  "title" text,
  "body" text,
  "is_visible" boolean NOT NULL DEFAULT true,
  "is_flagged" boolean NOT NULL DEFAULT false,
  "flag_reason" text,
  "helpful_count" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "reviews_product_idx" ON "reviews"("product_id");

-- WAITLIST
CREATE TABLE IF NOT EXISTS "waitlist_signups" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" citext NOT NULL,
  "source" text NOT NULL DEFAULT 'waitlist',
  "ip" inet,
  "ua" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS "contact_messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" text,
  "email" citext NOT NULL,
  "message" text NOT NULL,
  "ip" inet,
  "ua" text,
  "is_resolved" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- SELLER APPLICATIONS
CREATE TABLE IF NOT EXISTS "seller_applications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid REFERENCES "users"("id"),
  "name" text,
  "email" citext NOT NULL,
  "pitch" text NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "decided_by" uuid REFERENCES "users"("id"),
  "decided_at" timestamptz,
  "ip" inet,
  "ua" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- AUDIT LOG
CREATE TABLE IF NOT EXISTS "audit_log" (
  "id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "actor_id" uuid REFERENCES "users"("id"),
  "action" text NOT NULL,
  "target_type" text,
  "target_id" uuid,
  "payload" jsonb NOT NULL DEFAULT '{}',
  "ip" inet,
  "ua" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "audit_actor_idx" ON "audit_log"("actor_id", "created_at");
CREATE INDEX IF NOT EXISTS "audit_target_idx" ON "audit_log"("target_type", "target_id");

-- WEBHOOK EVENTS
CREATE TABLE IF NOT EXISTS "webhook_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "provider" text NOT NULL,
  "external_id" text NOT NULL,
  "type" text NOT NULL,
  "payload" jsonb NOT NULL,
  "processed_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "webhook_events_provider_external_uniq" ON "webhook_events"("provider", "external_id");

-- ADMIN SETTINGS
CREATE TABLE IF NOT EXISTS "admin_settings" (
  "key" text PRIMARY KEY,
  "value" jsonb NOT NULL,
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "updated_by" uuid REFERENCES "users"("id")
);

-- CRYPTO WALLETS
CREATE TABLE IF NOT EXISTS "crypto_wallets" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "label" text NOT NULL,
  "currency" text NOT NULL,
  "network" text NOT NULL,
  "address" text NOT NULL,
  "qr_url" text,
  "min_amount_cents" bigint NOT NULL DEFAULT 100,
  "expiry_minutes" integer NOT NULL DEFAULT 45,
  "network_fee_note" text,
  "confirmation_instructions" text,
  "is_active" boolean NOT NULL DEFAULT true,
  "sort_order" integer NOT NULL DEFAULT 0,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "crypto_wallets_active_idx" ON "crypto_wallets"("is_active");

-- CRYPTO PAYMENTS
CREATE TABLE IF NOT EXISTS "crypto_payments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "wallet_id" uuid NOT NULL REFERENCES "crypto_wallets"("id"),
  "currency" text NOT NULL,
  "network" text NOT NULL,
  "address" text NOT NULL,
  "fiat_amount_cents" bigint NOT NULL,
  "fiat_currency" text NOT NULL DEFAULT 'USD',
  "crypto_amount" numeric(30,12),
  "rate_snapshot" numeric(20,8),
  "rate_source" text,
  "tx_hash" text,
  "proof_url" text,
  "buyer_note" text,
  "status" text NOT NULL DEFAULT 'awaiting_payment',
  "admin_note" text,
  "verified_by" uuid REFERENCES "users"("id"),
  "verified_at" timestamptz,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "crypto_payments_order_idx" ON "crypto_payments"("order_id");
CREATE INDEX IF NOT EXISTS "crypto_payments_status_idx" ON "crypto_payments"("status");

-- SELLER LEDGER
CREATE TABLE IF NOT EXISTS "seller_ledger" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seller_id" uuid NOT NULL REFERENCES "sellers"("id") ON DELETE CASCADE,
  "order_id" uuid REFERENCES "orders"("id"),
  "type" text NOT NULL,
  "amount_cents" bigint NOT NULL,
  "description" text,
  "available_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "seller_ledger_seller_idx" ON "seller_ledger"("seller_id", "created_at");
CREATE INDEX IF NOT EXISTS "seller_ledger_type_idx" ON "seller_ledger"("type");

-- SELLER BALANCES
CREATE TABLE IF NOT EXISTS "seller_balances" (
  "seller_id" uuid PRIMARY KEY REFERENCES "sellers"("id") ON DELETE CASCADE,
  "pending_cents" bigint NOT NULL DEFAULT 0,
  "available_cents" bigint NOT NULL DEFAULT 0,
  "lifetime_paid_cents" bigint NOT NULL DEFAULT 0,
  "lifetime_earned_cents" bigint NOT NULL DEFAULT 0,
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

-- PAYOUT REQUESTS
CREATE TABLE IF NOT EXISTS "payout_requests" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seller_id" uuid NOT NULL REFERENCES "sellers"("id") ON DELETE CASCADE,
  "amount_cents" bigint NOT NULL,
  "method" text NOT NULL,
  "destination" text NOT NULL,
  "status" text NOT NULL DEFAULT 'pending',
  "txid" text,
  "admin_note" text,
  "decided_by" uuid REFERENCES "users"("id"),
  "decided_at" timestamptz,
  "paid_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "payout_requests_seller_idx" ON "payout_requests"("seller_id", "created_at");
CREATE INDEX IF NOT EXISTS "payout_requests_status_idx" ON "payout_requests"("status");

-- DISPUTE MESSAGES
CREATE TABLE IF NOT EXISTS "dispute_messages" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "dispute_id" uuid NOT NULL REFERENCES "disputes"("id") ON DELETE CASCADE,
  "sender_id" uuid NOT NULL REFERENCES "users"("id"),
  "body" text NOT NULL,
  "attachments" text[] NOT NULL DEFAULT '{}',
  "is_internal" boolean NOT NULL DEFAULT false,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "dispute_messages_dispute_idx" ON "dispute_messages"("dispute_id", "created_at");

-- DELIVERY LOG
CREATE TABLE IF NOT EXISTS "delivery_log" (
  "id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  "order_item_id" uuid NOT NULL REFERENCES "order_items"("id") ON DELETE CASCADE,
  "actor_id" uuid REFERENCES "users"("id"),
  "action" text NOT NULL,
  "payload" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "delivery_log_item_idx" ON "delivery_log"("order_item_id", "created_at");

-- NOTIFICATIONS
CREATE TABLE IF NOT EXISTS "notifications" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "kind" text NOT NULL,
  "title" text NOT NULL,
  "body" text,
  "href" text,
  "read_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "notifications_user_idx" ON "notifications"("user_id", "created_at");

-- KYC DOCUMENTS
CREATE TABLE IF NOT EXISTS "kyc_documents" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "seller_id" uuid NOT NULL REFERENCES "sellers"("id") ON DELETE CASCADE,
  "kind" text NOT NULL,
  "url" text NOT NULL,
  "note" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

-- EMAIL LOG
CREATE TABLE IF NOT EXISTS "email_log" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "to" citext NOT NULL,
  "subject" text NOT NULL,
  "template" text NOT NULL,
  "status" text NOT NULL,
  "provider_ref" text,
  "error_message" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "email_log_template_idx" ON "email_log"("template", "created_at");

-- PAYPAL PAYMENTS
CREATE TABLE IF NOT EXISTS "paypal_payments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "order_id" uuid NOT NULL REFERENCES "orders"("id") ON DELETE CASCADE,
  "provider_order_id" text NOT NULL UNIQUE,
  "capture_id" text,
  "fiat_amount_cents" bigint NOT NULL,
  "fiat_currency" text NOT NULL DEFAULT 'USD',
  "status" text NOT NULL DEFAULT 'created',
  "raw_payload" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "paypal_payments_order_idx" ON "paypal_payments"("order_id");
`;

async function run() {
  const sql = neon(process.env.DATABASE_URL!);
  console.log("Running migration...");
  const statements = DDL.split(";").map((s) => s.trim()).filter(Boolean);
  for (const stmt of statements) {
    await sql.query(stmt);
  }
  console.log(`Migration complete. Ran ${statements.length} statements.`);
}

run().catch((err) => { console.error(err); process.exit(1); });
