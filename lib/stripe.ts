import Stripe from "stripe";

/**
 * Server-side Stripe client. STRIPE_SECRET_KEY must never reach the client —
 * this module is only imported from route handlers.
 * TEST MODE until the key is explicitly switched to a live key by the owner.
 */
let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(key);
  }
  return stripeSingleton;
}

export function assertTestMode(): void {
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  if (key.startsWith("sk_live_") && process.env.STRIPE_ALLOW_LIVE !== "true") {
    // Guard rail: live key requires an explicit opt-in env flag.
    throw new Error("Live Stripe key detected but STRIPE_ALLOW_LIVE is not enabled");
  }
}
