/**
 * Pricing math.
 * Inputs are integer cents. Outputs are integer cents.
 *
 * Conventions:
 *   subtotalCents       = seller's listed price
 *   buyerServiceFee     = added on top of subtotal, paid by buyer
 *   buyerTotalCents     = what buyer pays (subtotal + service fee)
 *   platformCommission  = taken out of subtotal, kept by platform
 *   sellerNetCents      = subtotal - platformCommission, owed to seller
 *
 * Platform revenue per order = platformCommission + buyerServiceFee.
 */
import type { FeeSettings } from "./settings";

export type FeeBreakdown = {
  subtotalCents: number;
  buyerServiceFeeCents: number;
  buyerTotalCents: number;
  platformCommissionCents: number;
  sellerNetCents: number;
  platformRevenueCents: number;
};

export function computeFees(subtotalCents: number, fees: FeeSettings): FeeBreakdown {
  const sub = Math.max(0, Math.round(subtotalCents));
  // buyer fee
  let buyerFee = Math.round((sub * fees.buyerServiceFeePct) / 100) + fees.buyerServiceFeeFixedCents;
  buyerFee = Math.max(fees.minBuyerFeeCents, Math.min(fees.maxBuyerFeeCents, buyerFee));
  // commission
  let commission = Math.round((sub * fees.sellerCommissionPct) / 100);
  if (commission < fees.minSellerCommissionCents) commission = fees.minSellerCommissionCents;
  const sellerNet = Math.max(0, sub - commission);
  return {
    subtotalCents: sub,
    buyerServiceFeeCents: buyerFee,
    buyerTotalCents: sub + buyerFee,
    platformCommissionCents: commission,
    sellerNetCents: sellerNet,
    platformRevenueCents: commission + buyerFee,
  };
}
