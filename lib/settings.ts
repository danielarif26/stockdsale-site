/**
 * Admin settings — read-through cache + write API.
 * Stored as a single key/value table (`admin_settings`).
 * Each call returns a strongly typed default if the key is absent.
 */
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { adminSettings } from "@/db/schema";

export type FeeSettings = {
  sellerCommissionPct: number; // e.g. 10 = 10%
  buyerServiceFeePct: number; // e.g. 5 = 5%
  buyerServiceFeeFixedCents: number; // e.g. 30 = $0.30
  minBuyerFeeCents: number;
  maxBuyerFeeCents: number;
  minSellerCommissionCents: number;
};

export type PayoutSettings = {
  holdDays: number; // settlement period
  minPayoutCents: number;
  enabledMethods: string[]; // paypal | usdt_trc20 | usdt_erc20 | bank_manual | custom
};

export type PayPalSettings = {
  enabled: boolean;
  mode: "sandbox" | "live";
  // Secrets are NOT stored here in plaintext — set via env. This row only mirrors the toggle.
};

export const DEFAULTS = {
  fees: {
    sellerCommissionPct: 10,
    buyerServiceFeePct: 5,
    buyerServiceFeeFixedCents: 30,
    minBuyerFeeCents: 50,
    maxBuyerFeeCents: 9999,
    minSellerCommissionCents: 0,
  } as FeeSettings,
  payout: {
    holdDays: 7,
    minPayoutCents: 2000,
    enabledMethods: ["paypal", "usdt_trc20", "usdt_erc20", "bank_manual"],
  } as PayoutSettings,
  paypal: { enabled: false, mode: "sandbox" } as PayPalSettings,
};

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  try {
    const row = (await db.select().from(adminSettings).where(eq(adminSettings.key, key)).limit(1))[0];
    return (row?.value as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export async function setSetting(key: string, value: unknown, updatedBy?: string) {
  await db
    .insert(adminSettings)
    .values({ key, value: value as object, updatedBy: updatedBy ?? null })
    .onConflictDoUpdate({
      target: adminSettings.key,
      set: { value: value as object, updatedAt: new Date(), updatedBy: updatedBy ?? null },
    });
}

export async function getFeeSettings() {
  return getSetting<FeeSettings>("fees", DEFAULTS.fees);
}
export async function getPayoutSettings() {
  return getSetting<PayoutSettings>("payout", DEFAULTS.payout);
}
export async function getPayPalSettings() {
  return getSetting<PayPalSettings>("paypal", DEFAULTS.paypal);
}
