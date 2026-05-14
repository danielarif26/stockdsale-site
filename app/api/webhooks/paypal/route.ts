/**
 * PayPal webhook handler (BETA).
 * Verifies via PayPal Verify Webhook Signature API.
 * Idempotent via webhook_events row.
 */
import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { webhookEvents, paypalPayments, orders } from "@/db/schema";
import { paypalConfigured, verifyWebhookSignature } from "@/lib/paypal";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!paypalConfigured) {
    return NextResponse.json({ ok: false, error: "paypal_not_configured" }, { status: 501 });
  }
  const raw = await req.text();
  const ok = await verifyWebhookSignature(req.headers, raw);
  if (!ok) {
    return NextResponse.json({ ok: false, error: "signature_failed" }, { status: 400 });
  }

  let evt: { id?: string; event_type?: string; resource?: { id?: string; invoice_id?: string; supplementary_data?: { related_ids?: { order_id?: string } } } };
  try {
    evt = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  // Idempotency
  const externalId = `${evt.id ?? evt.event_type ?? "unknown"}`;
  const inserted = await db
    .insert(webhookEvents)
    .values({ provider: "paypal", externalId, type: evt.event_type ?? "unknown", payload: evt as unknown as object })
    .onConflictDoNothing({ target: [webhookEvents.provider, webhookEvents.externalId] })
    .returning({ id: webhookEvents.id });
  if (inserted.length === 0) return NextResponse.json({ ok: true, replayed: true });

  // We treat PAYMENT.CAPTURE.COMPLETED as the canonical "paid" signal.
  if (evt.event_type === "PAYMENT.CAPTURE.COMPLETED") {
    const ppOrderId =
      evt.resource?.supplementary_data?.related_ids?.order_id ?? null;
    if (ppOrderId) {
      const pp = (await db.select().from(paypalPayments).where(eq(paypalPayments.providerOrderId, ppOrderId)).limit(1))[0];
      if (pp && pp.status !== "completed") {
        // Real ledger writes happen on the return page; webhook is a backstop.
        await db.update(paypalPayments).set({ status: "completed", captureId: evt.resource?.id ?? null }).where(eq(paypalPayments.id, pp.id));
        await db.update(orders).set({ status: "paid", paidAt: new Date() }).where(eq(orders.id, pp.orderId));
      }
    }
  }

  await db.update(webhookEvents).set({ processedAt: new Date() }).where(eq(webhookEvents.id, inserted[0]!.id));
  return NextResponse.json({ ok: true });
}
