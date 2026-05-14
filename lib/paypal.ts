/**
 * PayPal (Orders v2 + Webhook verification).
 * Marked BETA — server-side flows are implemented and use real PayPal endpoints.
 * Always run in sandbox first.
 *
 * Required env:
 *   PAYPAL_CLIENT_ID
 *   PAYPAL_SECRET
 *   PAYPAL_WEBHOOK_ID  (for inbound webhook verification)
 *   PAYPAL_MODE        ("sandbox" | "live")  — also stored in admin_settings.paypal.mode
 */
import { getPayPalSettings } from "./settings";

export const paypalConfigured = Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_SECRET);

async function baseUrl(): Promise<string> {
  const setting = await getPayPalSettings();
  const mode = setting.mode ?? process.env.PAYPAL_MODE ?? "sandbox";
  return mode === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

async function token(): Promise<string> {
  if (!paypalConfigured) throw new Error("paypal_not_configured");
  const id = process.env.PAYPAL_CLIENT_ID!;
  const secret = process.env.PAYPAL_SECRET!;
  const auth = Buffer.from(`${id}:${secret}`).toString("base64");
  const url = `${await baseUrl()}/v1/oauth2/token`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`paypal_token_failed_${res.status}`);
  const json: { access_token: string } = await res.json();
  return json.access_token;
}

export type CreateOrderInput = {
  amountUsd: string; // e.g. "29.00"
  invoiceId: string; // we use the local order id; round-trips back via capture
  description?: string;
  returnUrl: string;
  cancelUrl: string;
};

export async function createPaypalOrder(input: CreateOrderInput): Promise<{ id: string; approveUrl: string }> {
  const t = await token();
  const url = `${await baseUrl()}/v2/checkout/orders`;
  const body = {
    intent: "CAPTURE",
    purchase_units: [
      {
        invoice_id: input.invoiceId,
        amount: { currency_code: "USD", value: input.amountUsd },
        description: input.description?.slice(0, 127) ?? "Stockd order",
      },
    ],
    application_context: {
      brand_name: "Stockd",
      user_action: "PAY_NOW",
      return_url: input.returnUrl,
      cancel_url: input.cancelUrl,
    },
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`paypal_create_failed_${res.status}_${await res.text()}`);
  const json: { id: string; links: { rel: string; href: string }[] } = await res.json();
  const approve = json.links.find((l) => l.rel === "approve")?.href;
  if (!approve) throw new Error("paypal_no_approve_link");
  return { id: json.id, approveUrl: approve };
}

export type CaptureResult = {
  status: "COMPLETED" | "PENDING" | "FAILED" | string;
  captureId?: string;
  raw: unknown;
};

export async function capturePaypalOrder(providerOrderId: string): Promise<CaptureResult> {
  const t = await token();
  const url = `${await baseUrl()}/v2/checkout/orders/${providerOrderId}/capture`;
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok) return { status: "FAILED", raw: json };
  const captureId = json?.purchase_units?.[0]?.payments?.captures?.[0]?.id as string | undefined;
  return { status: json.status, captureId, raw: json };
}

export async function verifyWebhookSignature(headers: Headers, rawBody: string): Promise<boolean> {
  if (!paypalConfigured) return false;
  const webhookId = process.env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) return false;
  const t = await token();
  const url = `${await baseUrl()}/v1/notifications/verify-webhook-signature`;
  const body = {
    auth_algo: headers.get("paypal-auth-algo"),
    cert_url: headers.get("paypal-cert-url"),
    transmission_id: headers.get("paypal-transmission-id"),
    transmission_sig: headers.get("paypal-transmission-sig"),
    transmission_time: headers.get("paypal-transmission-time"),
    webhook_id: webhookId,
    webhook_event: JSON.parse(rawBody),
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) return false;
  const json: { verification_status: "SUCCESS" | "FAILURE" } = await res.json();
  return json.verification_status === "SUCCESS";
}
