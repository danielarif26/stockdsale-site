/**
 * Email backend (Resend) — typed senders for every transactional event.
 * If RESEND_API_KEY is missing, we log to console and write `dev_noop`
 * into `email_log` so callers always succeed.
 */
import { Resend } from "resend";
import { db } from "@/db/client";
import { emailLog } from "@/db/schema";
import { FROM_EMAIL, SITE_NAME, SITE_URL } from "./site";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM ?? `${SITE_NAME} <${FROM_EMAIL}>`;
const adminList = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const resend = apiKey ? new Resend(apiKey) : null;

async function record(args: {
  to: string;
  subject: string;
  template: string;
  status: "sent" | "failed" | "dev_noop";
  providerRef?: string | null;
  errorMessage?: string | null;
}) {
  try {
    await db.insert(emailLog).values({
      to: args.to,
      subject: args.subject,
      template: args.template,
      status: args.status,
      providerRef: args.providerRef ?? null,
      errorMessage: args.errorMessage ?? null,
    });
  } catch (err) {
    console.error("[email_log] write failed", err);
  }
}

export type SendArgs = {
  to: string | string[];
  subject: string;
  html: string;
  template: string;
  text?: string;
  replyTo?: string;
};

export async function sendEmail(args: SendArgs): Promise<{ ok: boolean; id?: string; error?: string }> {
  const recipients = Array.isArray(args.to) ? args.to : [args.to];
  if (!resend) {
    console.log("[email:dev] would send →", { from, ...args });
    for (const r of recipients) await record({ to: r, subject: args.subject, template: args.template, status: "dev_noop" });
    return { ok: true, id: "dev-noop" };
  }
  try {
    const result = await resend.emails.send({
      from,
      to: args.to,
      subject: args.subject,
      html: args.html,
      text: args.text,
      replyTo: args.replyTo,
    });
    if (result.error) {
      for (const r of recipients) await record({ to: r, subject: args.subject, template: args.template, status: "failed", errorMessage: result.error.message });
      return { ok: false, error: result.error.message };
    }
    for (const r of recipients) await record({ to: r, subject: args.subject, template: args.template, status: "sent", providerRef: result.data?.id });
    return { ok: true, id: result.data?.id };
  } catch (err) {
    const msg = (err as Error).message;
    for (const r of recipients) await record({ to: r, subject: args.subject, template: args.template, status: "failed", errorMessage: msg });
    return { ok: false, error: msg };
  }
}

export async function notifyAdmins(...args: [template: string, subject: string, html: string] | [subject: string, html: string]) {
  // Overload: (template, subject, html) — preferred. Legacy: (subject, html).
  const [template, subject, html] = args.length === 3 ? args : ["admin_notify", args[0], args[1]];
  if (adminList.length === 0) return { ok: true, id: "no-admins" };
  return sendEmail({ to: adminList, subject: `[${SITE_NAME}] ${subject}`, html, template });
}

/** Legacy helper kept for back-compat with lib/actions/forms.ts. */
export function htmlBlock({ heading, body, footer }: { heading: string; body: string; footer?: string }) {
  return shell({ heading, body }) + (footer ? "" : "");
}

// ---------- HTML shell ----------
function shell({ heading, body, ctaLabel, ctaHref }: { heading: string; body: string; ctaLabel?: string; ctaHref?: string }) {
  const cta = ctaLabel && ctaHref
    ? `<p style="margin:24px 0"><a href="${ctaHref}" style="display:inline-block;padding:10px 18px;border-radius:999px;background:#10b981;color:#fff;font-weight:700;text-decoration:none">${ctaLabel}</a></p>`
    : "";
  return `<!doctype html>
<html><body style="font-family:-apple-system,BlinkMacSystemFont,system-ui,sans-serif;line-height:1.55;color:#0a0a0a;background:#f4f4f5;margin:0;padding:24px">
  <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e4e4e7;border-radius:20px;padding:32px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px">
      <strong style="font-size:18px;letter-spacing:-0.02em">stockd</strong>
      <span style="display:inline-block;width:8px;height:8px;background:#10b981;border-radius:999px"></span>
      <span style="color:#a1a1aa;font-weight:600">sale</span>
    </div>
    <h1 style="font-size:22px;margin:0 0 12px;letter-spacing:-0.02em">${heading}</h1>
    <div style="font-size:15px">${body}</div>
    ${cta}
    <p style="color:#71717a;font-size:12px;margin-top:24px">© ${new Date().getFullYear()} Stockd · ${SITE_URL}</p>
  </div>
</body></html>`;
}

// =====================================================================
// Typed senders — one per transactional event
// =====================================================================

export async function emailOrderCreated(to: string, args: { orderId: string; total: string }) {
  return sendEmail({
    template: "order_created",
    to,
    subject: `Your order ${args.orderId.slice(0, 8)} is on the way`,
    html: shell({
      heading: "Order received",
      body: `<p>Thanks for ordering on Stockd. We held your payment in escrow — the seller is delivering now.</p><p>Total: <strong>${args.total}</strong></p>`,
      ctaLabel: "View order",
      ctaHref: `${SITE_URL}/orders/${args.orderId}/`,
    }),
  });
}

export async function emailCryptoPending(to: string, args: { orderId: string; expectedCrypto: string; currency: string; network: string }) {
  return sendEmail({
    template: "crypto_pending",
    to,
    subject: `Complete your crypto payment (${args.currency} · ${args.network})`,
    html: shell({
      heading: "Send your crypto payment",
      body: `<p>Your order is waiting for payment.</p><p>Send <strong>${args.expectedCrypto}</strong> on the <strong>${args.network}</strong> network, then submit your transaction hash.</p>`,
      ctaLabel: "Open payment page",
      ctaHref: `${SITE_URL}/orders/${args.orderId}/`,
    }),
  });
}

export async function emailPaymentApproved(to: string, args: { orderId: string }) {
  return sendEmail({
    template: "payment_approved",
    to,
    subject: `Payment received — order ${args.orderId.slice(0, 8)}`,
    html: shell({
      heading: "Payment verified",
      body: `<p>We've verified your payment. The seller is now delivering your order.</p>`,
      ctaLabel: "View order",
      ctaHref: `${SITE_URL}/orders/${args.orderId}/`,
    }),
  });
}

export async function emailProductDelivered(to: string, args: { orderId: string }) {
  return sendEmail({
    template: "product_delivered",
    to,
    subject: `Your Stockd order is ready`,
    html: shell({
      heading: "Delivered",
      body: `<p>Your order is ready to view and download.</p>`,
      ctaLabel: "Open downloads",
      ctaHref: `${SITE_URL}/orders/${args.orderId}/`,
    }),
  });
}

export async function emailDisputeOpened(to: string, args: { orderId: string; disputeId: string }) {
  return sendEmail({
    template: "dispute_opened",
    to,
    subject: `Dispute opened on order ${args.orderId.slice(0, 8)}`,
    html: shell({
      heading: "Dispute opened",
      body: `<p>A buyer has opened a dispute on this order. Please respond within 24 hours.</p>`,
      ctaLabel: "Open thread",
      ctaHref: `${SITE_URL}/dashboard/disputes/${args.disputeId}/`,
    }),
  });
}

export async function emailDisputeUpdated(to: string, args: { disputeId: string }) {
  return sendEmail({
    template: "dispute_updated",
    to,
    subject: `New message on your dispute`,
    html: shell({
      heading: "Dispute updated",
      body: `<p>There's a new reply on your dispute.</p>`,
      ctaLabel: "Open thread",
      ctaHref: `${SITE_URL}/dashboard/disputes/${args.disputeId}/`,
    }),
  });
}

export async function emailProductApproved(to: string, args: { title: string; slug: string }) {
  return sendEmail({
    template: "product_approved",
    to,
    subject: `Your product is live — ${args.title}`,
    html: shell({
      heading: "Approved and live",
      body: `<p><strong>${args.title}</strong> is now available in the marketplace.</p>`,
      ctaLabel: "View listing",
      ctaHref: `${SITE_URL}/p/${args.slug}/`,
    }),
  });
}

export async function emailProductRejected(to: string, args: { title: string; reason: string | null }) {
  return sendEmail({
    template: "product_rejected",
    to,
    subject: `Listing not approved — ${args.title}`,
    html: shell({
      heading: "Listing not approved",
      body: `<p>We couldn't approve <strong>${args.title}</strong>.</p>${args.reason ? `<p>Reason: ${args.reason}</p>` : ""}<p>Edit the listing and resubmit when ready.</p>`,
      ctaLabel: "Open seller hub",
      ctaHref: `${SITE_URL}/dashboard/seller/products/`,
    }),
  });
}

export async function emailPayoutRequested(to: string, args: { amount: string; method: string }) {
  return sendEmail({
    template: "payout_requested",
    to,
    subject: `New payout request — ${args.amount}`,
    html: shell({
      heading: "Payout requested",
      body: `<p>A seller has requested <strong>${args.amount}</strong> via <strong>${args.method}</strong>.</p>`,
      ctaLabel: "Open admin queue",
      ctaHref: `${SITE_URL}/dashboard/admin/payouts/`,
    }),
  });
}

export async function emailPayoutPaid(to: string, args: { amount: string; method: string; txid?: string | null }) {
  return sendEmail({
    template: "payout_paid",
    to,
    subject: `Payout sent — ${args.amount}`,
    html: shell({
      heading: "Payout sent",
      body: `<p>We've sent <strong>${args.amount}</strong> via <strong>${args.method}</strong>.${args.txid ? ` TX: <code>${args.txid}</code>` : ""}</p>`,
      ctaLabel: "View wallet",
      ctaHref: `${SITE_URL}/dashboard/seller/payouts/`,
    }),
  });
}

export async function emailSellerNewSale(to: string, args: { orderId: string; total: string }) {
  return sendEmail({
    template: "seller_new_sale",
    to,
    subject: `New sale — ${args.total}`,
    html: shell({
      heading: "You made a sale",
      body: `<p>Order ${args.orderId.slice(0, 8)} for <strong>${args.total}</strong>. Funds will become available after the hold period.</p>`,
      ctaLabel: "Open seller hub",
      ctaHref: `${SITE_URL}/dashboard/seller/`,
    }),
  });
}
