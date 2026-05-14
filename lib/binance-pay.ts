/**
 * Binance Pay (merchant) client — V2 API.
 *
 * Docs: https://developers.binance.com/docs/binance-pay/api-order-create-v2
 *
 * Required env:
 *   BINANCE_PAY_API_KEY     — your merchant API key (a.k.a. Certificate SN)
 *   BINANCE_PAY_API_SECRET  — your merchant API secret
 *   BINANCE_PAY_BASE_URL    — defaults to https://bpay.binanceapi.com
 *
 * Without keys: every call returns { ok:false, error:"binance_pay_not_configured" }
 * so the rest of the app keeps building / running.
 *
 * Webhook verification:
 *   For production, Binance signs notifications with a rotating certificate.
 *   We verify HMAC-SHA512 with the merchant secret, which is the documented V2
 *   notification signing scheme. If you switch to certificate verification later,
 *   replace `verifyWebhookSignature()` only.
 */
import crypto from "node:crypto";

const BASE_URL = process.env.BINANCE_PAY_BASE_URL ?? "https://bpay.binanceapi.com";
const API_KEY = process.env.BINANCE_PAY_API_KEY;
const API_SECRET = process.env.BINANCE_PAY_API_SECRET;

export type BPayResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; details?: unknown };

export type CreateOrderInput = {
  merchantTradeNo: string; // unique <= 32 chars
  totalAmount: string; // e.g. "29.00"
  currency: string; // "USDT" | "USD" | "EUR" — fiat allowed; Binance auto-converts at checkout
  productName: string;
  productDetail?: string;
  buyerEmail?: string;
  returnUrl?: string; // success redirect
  cancelUrl?: string; // cancel redirect
  webhookUrl?: string; // optional override (otherwise merchant default)
};

export type CreateOrderData = {
  prepayId: string;
  terminalType: string;
  expireTime: number;
  qrcodeLink: string;
  qrContent: string;
  checkoutUrl: string; // browser-friendly checkout page
  deeplink: string;
  universalUrl: string;
};

export type OrderStatus =
  | "INITIAL"
  | "PENDING"
  | "PAID"
  | "CANCELED"
  | "ERROR"
  | "REFUNDING"
  | "REFUNDED"
  | "EXPIRED";

function nonce(): string {
  return crypto.randomBytes(16).toString("hex").slice(0, 32);
}

function sign(payload: string): { ts: string; nonceStr: string; signature: string } {
  if (!API_SECRET) throw new Error("BINANCE_PAY_API_SECRET missing");
  const ts = Date.now().toString();
  const nonceStr = nonce();
  const toSign = `${ts}\n${nonceStr}\n${payload}\n`;
  const hmac = crypto.createHmac("sha512", API_SECRET).update(toSign).digest("hex").toUpperCase();
  return { ts, nonceStr, signature: hmac };
}

async function call<T>(path: string, body: unknown): Promise<BPayResult<T>> {
  if (!API_KEY || !API_SECRET) {
    return { ok: false, error: "binance_pay_not_configured" };
  }
  const payload = JSON.stringify(body);
  const { ts, nonceStr, signature } = sign(payload);

  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "BinancePay-Timestamp": ts,
      "BinancePay-Nonce": nonceStr,
      "BinancePay-Certificate-SN": API_KEY,
      "BinancePay-Signature": signature,
    },
    body: payload,
    cache: "no-store",
  });

  let json: { status?: string; code?: string; data?: T; errorMessage?: string } | null = null;
  try {
    json = await res.json();
  } catch {
    return { ok: false, error: `non_json_response_${res.status}` };
  }
  if (!res.ok || json?.status !== "SUCCESS") {
    return {
      ok: false,
      error: json?.errorMessage ?? json?.code ?? `http_${res.status}`,
      details: json,
    };
  }
  return { ok: true, data: json.data as T };
}

// --- Public surface --------------------------------------------------------

export async function createOrder(input: CreateOrderInput): Promise<BPayResult<CreateOrderData>> {
  const body = {
    env: { terminalType: "WEB" },
    merchantTradeNo: input.merchantTradeNo,
    orderAmount: input.totalAmount,
    currency: input.currency,
    goods: {
      goodsType: "02", // virtual goods
      goodsCategory: "Z000", // others
      referenceGoodsId: input.merchantTradeNo,
      goodsName: input.productName.slice(0, 256),
      goodsDetail: (input.productDetail ?? input.productName).slice(0, 256),
    },
    buyer: input.buyerEmail ? { buyerEmail: input.buyerEmail } : undefined,
    returnUrl: input.returnUrl,
    cancelUrl: input.cancelUrl,
    webhookUrl: input.webhookUrl,
  };
  return call<CreateOrderData>("/binancepay/openapi/v2/order", body);
}

export async function queryOrder(merchantTradeNo: string): Promise<
  BPayResult<{
    status: OrderStatus;
    transactionId?: string;
    transactTime?: number;
    orderAmount: string;
    currency: string;
  }>
> {
  return call("/binancepay/openapi/v2/order/query", { merchantTradeNo });
}

export async function refundOrder(args: {
  refundRequestId: string;
  prepayId: string;
  refundAmount: string;
  refundReason?: string;
}): Promise<BPayResult<{ refundRequestId: string; status: string }>> {
  return call("/binancepay/openapi/order/refund", args);
}

/**
 * Verify the HMAC-SHA512 signature on an incoming webhook.
 * Headers expected: BinancePay-Timestamp, BinancePay-Nonce, BinancePay-Signature.
 * `body` MUST be the exact raw bytes the request arrived with — do NOT re-stringify a parsed object.
 */
export function verifyWebhookSignature(args: {
  body: string;
  timestamp: string | null;
  nonceStr: string | null;
  signature: string | null;
}): boolean {
  if (!API_SECRET) return false;
  if (!args.timestamp || !args.nonceStr || !args.signature) return false;
  const toSign = `${args.timestamp}\n${args.nonceStr}\n${args.body}\n`;
  const expected = crypto.createHmac("sha512", API_SECRET).update(toSign).digest("hex").toUpperCase();
  // constant-time compare
  const a = Buffer.from(expected);
  const b = Buffer.from(args.signature.toUpperCase());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const isConfigured = () => Boolean(API_KEY && API_SECRET);
