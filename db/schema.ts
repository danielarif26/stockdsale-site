/**
 * Drizzle schema for Stockd marketplace v0.2.
 * Money columns are bigint cents (USD).
 * Uses postgres extensions: pgcrypto (gen_random_uuid), citext (case-insensitive emails/handles).
 *
 * After editing: `npm run db:push` (dev) or `npm run db:generate && npm run db:migrate` (prod).
 */
import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  integer,
  smallint,
  bigint,
  numeric,
  jsonb,
  inet,
  index,
  uniqueIndex,
  customType,
} from "drizzle-orm/pg-core";

// --- citext (case-insensitive text) custom type ---
export const citext = customType<{ data: string; driverData: string }>({
  dataType: () => "citext",
});

// =====================================================================
// USERS / AUTH (BetterAuth-compatible shape)
// =====================================================================
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: citext("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  name: text("name").notNull(),
  image: text("image"),
  handle: citext("handle").notNull().unique(),
  country: text("country"),
  locale: text("locale").default("en"),
  role: text("role").notNull().default("buyer"), // buyer | seller | admin | support
  isBanned: boolean("is_banned").notNull().default(false),
  bannedReason: text("banned_reason"),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

// BetterAuth session table
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// BetterAuth account (oauth + credential storage)
export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  password: text("password"),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// BetterAuth verification (email tokens, magic links)
export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

// =====================================================================
// SELLERS
// =====================================================================
export const sellers = pgTable(
  "sellers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }).unique(),
    storefrontName: text("storefront_name").notNull(),
    storefrontSlug: citext("storefront_slug").notNull().unique(),
    bio: text("bio"),
    bannerUrl: text("banner_url"),
    websiteUrl: text("website_url"),
    socialLinks: jsonb("social_links").notNull().default(sql`'{}'::jsonb`),
    tier: smallint("tier").notNull().default(0), // 0 | 1 | 2
    kycStatus: text("kyc_status").notNull().default("none"), // none | pending | verified | rejected | needs_info | suspended | trusted
    kycProviderRef: text("kyc_provider_ref"),
    legalName: text("legal_name"),
    businessName: text("business_name"),
    kycCountry: text("kyc_country"),
    kycEmail: citext("kyc_email"),
    kycPayoutMethod: text("kyc_payout_method"),
    kycPayoutAddress: text("kyc_payout_address"),
    kycSocialUrl: text("kyc_social_url"),
    kycProofSource: text("kyc_proof_source"),
    kycSubmittedAt: timestamp("kyc_submitted_at", { withTimezone: true }),
    kycReviewedAt: timestamp("kyc_reviewed_at", { withTimezone: true }),
    kycReviewedBy: uuid("kyc_reviewed_by"),
    kycAdminNote: text("kyc_admin_note"),
    stripeAccountId: text("stripe_account_id"),
    paypalEmail: citext("paypal_email"),
    payoutMethod: text("payout_method").default("stripe"),
    payoutCurrency: text("payout_currency").default("USD"),
    ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }).notNull().default("0"),
    ratingCount: integer("rating_count").notNull().default(0),
    trustScore: numeric("trust_score", { precision: 5, scale: 2 }).notNull().default("50.00"),
    totalGmvCents: bigint("total_gmv_cents", { mode: "bigint" }).notNull().default(0n),
    isPro: boolean("is_pro").notNull().default(false),
    isStudio: boolean("is_studio").notNull().default(false),
    proRenewsAt: timestamp("pro_renews_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    tierIdx: index("sellers_tier_idx").on(t.tier),
    trustIdx: index("sellers_trust_idx").on(t.trustScore),
  })
);

// =====================================================================
// CATEGORIES (with subcategories via parent_id)
// =====================================================================
export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  parentId: uuid("parent_id"),
  slug: citext("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  emoji: text("emoji"),
  iconUrl: text("icon_url"),
  position: integer("position").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  requiresVendorAuth: boolean("requires_vendor_auth").notNull().default(false),
  metaTitle: text("meta_title"),
  metaDesc: text("meta_desc"),
  // Optional landing page content (Markdown rendered on /c/[slug]/)
  landingMd: text("landing_md"),
});

// =====================================================================
// PRODUCTS — with approval workflow
// =====================================================================
export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sellerId: uuid("seller_id").references(() => sellers.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id").references(() => categories.id),
    subcategoryId: uuid("subcategory_id"),
    type: text("type").notNull(), // digital_download | license_key | course | service | bundle | subscription_deal | game_key | game_topup
    status: text("status").notNull().default("draft"), // draft | review | live | rejected | paused | removed | suspended
    rejectionReason: text("rejection_reason"),
    moderationFlag: text("moderation_flag"), // null | risky | needs_proof
    slug: citext("slug").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    descriptionMd: text("description_md").notNull(),
    coverUrl: text("cover_url"),
    galleryUrls: text("gallery_urls").array().notNull().default(sql`'{}'`),
    priceCents: bigint("price_cents", { mode: "bigint" }).notNull(),
    compareAtCents: bigint("compare_at_cents", { mode: "bigint" }),
    currency: text("currency").notNull().default("USD"),
    inventory: integer("inventory"), // null = unlimited
    deliveryMode: text("delivery_mode").notNull().default("file"), // file | license_pool | external_url | manual | service | account
    deliveryUrl: text("delivery_url"),
    deliveryTimeMinutes: integer("delivery_time_minutes").notNull().default(0), // 0 = instant
    deliveryInstructions: text("delivery_instructions"),
    sellerNotes: text("seller_notes"),
    warrantyDays: integer("warranty_days").notNull().default(0),
    warrantyTerms: text("warranty_terms"),
    refundPolicyMd: text("refund_policy_md"),
    sourceType: text("source_type"), // self_created | authorized_reseller | vendor_approved | original_license | other
    sourceAttestation: text("source_attestation"),
    language: text("language").default("en"),
    region: text("region").default("global"),
    brandName: text("brand_name"),
    metaTitle: text("meta_title"),
    metaDesc: text("meta_desc"),
    faq: jsonb("faq").notNull().default(sql`'[]'::jsonb`),
    tags: text("tags").array().notNull().default(sql`'{}'`),
    isFeatured: boolean("is_featured").notNull().default(false),
    ratingAvg: numeric("rating_avg", { precision: 3, scale: 2 }).notNull().default("0"),
    ratingCount: integer("rating_count").notNull().default(0),
    salesCount: integer("sales_count").notNull().default(0),
    viewsCount: integer("views_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    approvedBy: uuid("approved_by").references(() => users.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => ({
    statusIdx: index("products_status_idx").on(t.status),
    sellerIdx: index("products_seller_idx").on(t.sellerId),
    categoryIdx: index("products_category_idx").on(t.categoryId),
    slugUniq: uniqueIndex("products_slug_uniq").on(t.slug),
  })
);

// =====================================================================
// ORDERS / DELIVERIES
// =====================================================================
export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    buyerId: uuid("buyer_id").notNull().references(() => users.id),
    status: text("status").notNull().default("pending"), // pending | paid | delivered | released | refunded | disputed | cancelled
    subtotalCents: bigint("subtotal_cents", { mode: "bigint" }).notNull(),
    discountCents: bigint("discount_cents", { mode: "bigint" }).notNull().default(0n),
    feeCents: bigint("fee_cents", { mode: "bigint" }).notNull().default(0n),
    totalCents: bigint("total_cents", { mode: "bigint" }).notNull(),
    currency: text("currency").notNull().default("USD"),
    paymentProvider: text("payment_provider"), // stripe | paypal | crypto
    paymentRef: text("payment_ref"),
    buyerIp: inet("buyer_ip"),
    buyerCountry: text("buyer_country"),
    buyerUa: text("buyer_ua"),
    riskScore: numeric("risk_score", { precision: 5, scale: 2 }),
    referralCode: text("referral_code"),
    couponCode: text("coupon_code"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    releasedAt: timestamp("released_at", { withTimezone: true }),
    refundedAt: timestamp("refunded_at", { withTimezone: true }),
  },
  (t) => ({
    buyerIdx: index("orders_buyer_idx").on(t.buyerId),
    statusIdx: index("orders_status_idx").on(t.status),
    createdIdx: index("orders_created_idx").on(t.createdAt),
  })
);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").notNull().references(() => products.id),
  sellerId: uuid("seller_id").references(() => sellers.id),
  quantity: integer("quantity").notNull().default(1),
  unitPriceCents: bigint("unit_price_cents", { mode: "bigint" }).notNull(),
  commissionBps: integer("commission_bps").notNull(),
  commissionCents: bigint("commission_cents", { mode: "bigint" }).notNull(),
  sellerNetCents: bigint("seller_net_cents", { mode: "bigint" }).notNull(),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  deliveryPayload: jsonb("delivery_payload"),
});

export const deliveries = pgTable(
  "deliveries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderItemId: uuid("order_item_id").notNull().references(() => orderItems.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // file | license | url | manual
    payload: jsonb("payload").notNull(),
    downloadToken: text("download_token").unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    downloadCount: integer("download_count").notNull().default(0),
    maxDownloads: integer("max_downloads").default(5),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ tokenIdx: index("deliveries_token_idx").on(t.downloadToken) })
);

// =====================================================================
// PAYMENTS / PAYOUTS (skeleton)
// =====================================================================
export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // stripe | paypal | crypto
  providerRef: text("provider_ref").notNull(),
  amountCents: bigint("amount_cents", { mode: "bigint" }).notNull(),
  currency: text("currency").notNull().default("USD"),
  status: text("status").notNull(), // requires_action | succeeded | failed | refunded
  rawPayload: jsonb("raw_payload"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const payouts = pgTable("payouts", {
  id: uuid("id").primaryKey().defaultRandom(),
  sellerId: uuid("seller_id").notNull().references(() => sellers.id, { onDelete: "cascade" }),
  amountCents: bigint("amount_cents", { mode: "bigint" }).notNull(),
  currency: text("currency").notNull().default("USD"),
  method: text("method").notNull(), // stripe | paypal | crypto
  providerRef: text("provider_ref"),
  status: text("status").notNull().default("pending"), // pending | processing | paid | failed
  failureReason: text("failure_reason"),
  initiatedAt: timestamp("initiated_at", { withTimezone: true }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
});

// =====================================================================
// DISPUTES
// =====================================================================
export const disputes = pgTable(
  "disputes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id),
    openedBy: uuid("opened_by").notNull().references(() => users.id),
    againstUserId: uuid("against_user_id").references(() => users.id),
    reason: text("reason").notNull(), // not_received | not_as_described | license_invalid | duplicate | fraud | other
    description: text("description").notNull(),
    status: text("status").notNull().default("open"),
    resolution: text("resolution"),
    refundCents: bigint("refund_cents", { mode: "bigint" }).notNull().default(0n),
    evidenceUrls: text("evidence_urls").array().notNull().default(sql`'{}'`),
    firstResponseAt: timestamp("first_response_at", { withTimezone: true }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    statusIdx: index("disputes_status_idx").on(t.status),
    orderIdx: index("disputes_order_idx").on(t.orderId),
  })
);

// =====================================================================
// REVIEWS — verified purchase
// =====================================================================
export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "cascade" }),
    orderItemId: uuid("order_item_id").notNull().references(() => orderItems.id, { onDelete: "cascade" }).unique(),
    buyerId: uuid("buyer_id").notNull().references(() => users.id),
    rating: smallint("rating").notNull(),
    title: text("title"),
    body: text("body"),
    isVisible: boolean("is_visible").notNull().default(true),
    isFlagged: boolean("is_flagged").notNull().default(false),
    flagReason: text("flag_reason"),
    helpfulCount: integer("helpful_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ productIdx: index("reviews_product_idx").on(t.productId) })
);

// =====================================================================
// FORM SUBMISSIONS (waitlist, contact, seller-application)
// =====================================================================
export const waitlistSignups = pgTable("waitlist_signups", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: citext("email").notNull(),
  source: text("source").notNull().default("waitlist"),
  ip: inet("ip"),
  ua: text("ua"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name"),
  email: citext("email").notNull(),
  message: text("message").notNull(),
  ip: inet("ip"),
  ua: text("ua"),
  isResolved: boolean("is_resolved").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sellerApplications = pgTable("seller_applications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").references(() => users.id),
  name: text("name"),
  email: citext("email").notNull(),
  pitch: text("pitch").notNull(),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  decidedBy: uuid("decided_by").references(() => users.id),
  decidedAt: timestamp("decided_at", { withTimezone: true }),
  ip: inet("ip"),
  ua: text("ua"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// =====================================================================
// AUDIT LOG (admin actions)
// =====================================================================
export const auditLog = pgTable(
  "audit_log",
  {
    id: bigint("id", { mode: "bigint" }).primaryKey().generatedAlwaysAsIdentity(),
    actorId: uuid("actor_id").references(() => users.id),
    action: text("action").notNull(),
    targetType: text("target_type"),
    targetId: uuid("target_id"),
    payload: jsonb("payload").notNull().default(sql`'{}'::jsonb`),
    ip: inet("ip"),
    ua: text("ua"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    actorIdx: index("audit_actor_idx").on(t.actorId, t.createdAt),
    targetIdx: index("audit_target_idx").on(t.targetType, t.targetId),
  })
);

// =====================================================================
// WEBHOOK INBOX (idempotency for payment providers)
// =====================================================================
export const webhookEvents = pgTable(
  "webhook_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: text("provider").notNull(),
    externalId: text("external_id").notNull(),
    type: text("type").notNull(),
    payload: jsonb("payload").notNull(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    uniq: uniqueIndex("webhook_events_provider_external_uniq").on(t.provider, t.externalId),
  })
);

// =====================================================================
// ADMIN SETTINGS — single key/value bag for platform-wide config
// =====================================================================
export const adminSettings = pgTable("admin_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  updatedBy: uuid("updated_by").references(() => users.id),
});

// =====================================================================
// CRYPTO WALLETS (admin-managed; buyers see when they pick this method)
// =====================================================================
export const cryptoWallets = pgTable(
  "crypto_wallets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    label: text("label").notNull(), // e.g. "Main USDT TRC20"
    currency: text("currency").notNull(), // USDT | BTC | ETH | LTC | SOL | BNB | MATIC | custom
    network: text("network").notNull(), // TRC20 | ERC20 | BEP20 | mainnet | etc
    address: text("address").notNull(),
    qrUrl: text("qr_url"), // optional override; default = api.qrserver.com
    minAmountCents: bigint("min_amount_cents", { mode: "bigint" }).notNull().default(100n),
    expiryMinutes: integer("expiry_minutes").notNull().default(45),
    networkFeeNote: text("network_fee_note"),
    confirmationInstructions: text("confirmation_instructions"),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ activeIdx: index("crypto_wallets_active_idx").on(t.isActive) })
);

// =====================================================================
// CRYPTO PAYMENTS (one per attempted crypto checkout)
// =====================================================================
export const cryptoPayments = pgTable(
  "crypto_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    walletId: uuid("wallet_id").notNull().references(() => cryptoWallets.id),
    currency: text("currency").notNull(),
    network: text("network").notNull(),
    address: text("address").notNull(),
    fiatAmountCents: bigint("fiat_amount_cents", { mode: "bigint" }).notNull(), // what buyer owes in USD cents
    fiatCurrency: text("fiat_currency").notNull().default("USD"),
    cryptoAmount: numeric("crypto_amount", { precision: 30, scale: 12 }), // expected coin amount at snapshot rate
    rateSnapshot: numeric("rate_snapshot", { precision: 20, scale: 8 }), // 1 crypto = X fiat at order time
    rateSource: text("rate_source"),
    txHash: text("tx_hash"),
    proofUrl: text("proof_url"), // buyer-uploaded screenshot URL
    buyerNote: text("buyer_note"),
    status: text("status").notNull().default("awaiting_payment"),
    // awaiting_payment | awaiting_review | verified | underpaid | overpaid | rejected | expired | refunded
    adminNote: text("admin_note"),
    verifiedBy: uuid("verified_by").references(() => users.id),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    orderIdx: index("crypto_payments_order_idx").on(t.orderId),
    statusIdx: index("crypto_payments_status_idx").on(t.status),
  })
);

// =====================================================================
// SELLER LEDGER — every credit/debit on a seller balance
// =====================================================================
export const sellerLedger = pgTable(
  "seller_ledger",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sellerId: uuid("seller_id").notNull().references(() => sellers.id, { onDelete: "cascade" }),
    orderId: uuid("order_id").references(() => orders.id),
    type: text("type").notNull(),
    // sale_pending | sale_available | refund | chargeback | payout | adjustment | fee
    amountCents: bigint("amount_cents", { mode: "bigint" }).notNull(),
    description: text("description"),
    availableAt: timestamp("available_at", { withTimezone: true }), // when pending becomes available
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    sellerIdx: index("seller_ledger_seller_idx").on(t.sellerId, t.createdAt),
    typeIdx: index("seller_ledger_type_idx").on(t.type),
  })
);

export const sellerBalances = pgTable("seller_balances", {
  sellerId: uuid("seller_id").primaryKey().references(() => sellers.id, { onDelete: "cascade" }),
  pendingCents: bigint("pending_cents", { mode: "bigint" }).notNull().default(0n),
  availableCents: bigint("available_cents", { mode: "bigint" }).notNull().default(0n),
  lifetimePaidCents: bigint("lifetime_paid_cents", { mode: "bigint" }).notNull().default(0n),
  lifetimeEarnedCents: bigint("lifetime_earned_cents", { mode: "bigint" }).notNull().default(0n),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// =====================================================================
// PAYOUT REQUESTS — seller-initiated, admin-approved
// =====================================================================
export const payoutRequests = pgTable(
  "payout_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sellerId: uuid("seller_id").notNull().references(() => sellers.id, { onDelete: "cascade" }),
    amountCents: bigint("amount_cents", { mode: "bigint" }).notNull(),
    method: text("method").notNull(), // paypal | usdt_trc20 | usdt_erc20 | bank_manual | custom
    destination: text("destination").notNull(), // PayPal email, wallet address, etc
    status: text("status").notNull().default("pending"),
    // pending | approved | paid | rejected | cancelled
    txid: text("txid"),
    adminNote: text("admin_note"),
    decidedBy: uuid("decided_by").references(() => users.id),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    sellerIdx: index("payout_requests_seller_idx").on(t.sellerId, t.createdAt),
    statusIdx: index("payout_requests_status_idx").on(t.status),
  })
);

// =====================================================================
// DISPUTE MESSAGES (thread on each dispute)
// =====================================================================
export const disputeMessages = pgTable(
  "dispute_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    disputeId: uuid("dispute_id").notNull().references(() => disputes.id, { onDelete: "cascade" }),
    senderId: uuid("sender_id").notNull().references(() => users.id),
    body: text("body").notNull(),
    attachments: text("attachments").array().notNull().default(sql`'{}'`),
    isInternal: boolean("is_internal").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ disputeIdx: index("dispute_messages_dispute_idx").on(t.disputeId, t.createdAt) })
);

// =====================================================================
// DELIVERY LOG (audit trail for product delivery)
// =====================================================================
export const deliveryLog = pgTable(
  "delivery_log",
  {
    id: bigint("id", { mode: "bigint" }).primaryKey().generatedAlwaysAsIdentity(),
    orderItemId: uuid("order_item_id").notNull().references(() => orderItems.id, { onDelete: "cascade" }),
    actorId: uuid("actor_id").references(() => users.id),
    action: text("action").notNull(), // delivered_url | delivered_file | delivered_license | manual_seller | confirmed_buyer
    payload: jsonb("payload"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ itemIdx: index("delivery_log_item_idx").on(t.orderItemId, t.createdAt) })
);

// =====================================================================
// NOTIFICATIONS (per-user inbox)
// =====================================================================
export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // order_paid | dispute_opened | payout_approved | etc
    title: text("title").notNull(),
    body: text("body"),
    href: text("href"),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ userIdx: index("notifications_user_idx").on(t.userId, t.createdAt) })
);

// =====================================================================
// KYC DOCUMENT UPLOADS
// =====================================================================
export const kycDocuments = pgTable("kyc_documents", {
  id: uuid("id").primaryKey().defaultRandom(),
  sellerId: uuid("seller_id").notNull().references(() => sellers.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(), // id_document | business_doc | source_proof | other
  url: text("url").notNull(),
  note: text("note"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// =====================================================================
// EMAIL LOG (every transactional send is recorded)
// =====================================================================
export const emailLog = pgTable(
  "email_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    to: citext("to").notNull(),
    subject: text("subject").notNull(),
    template: text("template").notNull(),
    status: text("status").notNull(), // queued | sent | failed | dev_noop
    providerRef: text("provider_ref"),
    errorMessage: text("error_message"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ tplIdx: index("email_log_template_idx").on(t.template, t.createdAt) })
);

// =====================================================================
// PAYPAL PAYMENTS
// =====================================================================
export const paypalPayments = pgTable(
  "paypal_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    providerOrderId: text("provider_order_id").notNull().unique(),
    captureId: text("capture_id"),
    fiatAmountCents: bigint("fiat_amount_cents", { mode: "bigint" }).notNull(),
    fiatCurrency: text("fiat_currency").notNull().default("USD"),
    status: text("status").notNull().default("created"),
    // created | approved | completed | failed | refunded
    rawPayload: jsonb("raw_payload"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({ orderIdx: index("paypal_payments_order_idx").on(t.orderId) })
);

// =====================================================================
// Helpful types
// =====================================================================
export type User = typeof users.$inferSelect;
export type Seller = typeof sellers.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type CryptoWallet = typeof cryptoWallets.$inferSelect;
export type CryptoPayment = typeof cryptoPayments.$inferSelect;
export type PayoutRequest = typeof payoutRequests.$inferSelect;
export type AdminSetting = typeof adminSettings.$inferSelect;
