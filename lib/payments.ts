/**
 * Payment provider registry.
 *
 *   primary = "binance_pay"   (default; on as long as BINANCE_PAY_* env is set)
 *   optional = "paypal"       (off until PAYPAL_CLIENT_ID + PAYPAL_SECRET are set)
 *
 * Add Stripe / Coinbase Commerce / etc. by following the same shape.
 */
import { isConfigured as binanceConfigured } from "./binance-pay";

export type PaymentProvider = "binance_pay" | "paypal";

export const PRIMARY: PaymentProvider = "binance_pay";

export function paypalConfigured(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_SECRET);
}

export type ProviderInfo = {
  id: PaymentProvider;
  label: string;
  enabled: boolean;
  description: string;
};

export function listProviders(): ProviderInfo[] {
  return [
    {
      id: "binance_pay",
      label: "Binance Pay (crypto)",
      enabled: binanceConfigured(),
      description: "Pay with USDT, BTC, BNB, ETH, and 100+ coins. Instant settlement.",
    },
    {
      id: "paypal",
      label: "PayPal",
      enabled: paypalConfigured(),
      description: "Optional — turn on by setting PAYPAL_CLIENT_ID + PAYPAL_SECRET.",
    },
  ];
}

export function defaultProvider(): PaymentProvider {
  if (binanceConfigured()) return "binance_pay";
  if (paypalConfigured()) return "paypal";
  return "binance_pay"; // still default; checkout will surface "not configured" cleanly
}
