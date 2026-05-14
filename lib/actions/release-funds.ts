/**
 * Settlement release job.
 * Move seller_ledger entries of type `sale_pending` whose availableAt has passed
 * into matching `sale_available` entries, and update the aggregated seller_balances.
 *
 * Idempotency: a `sale_pending` row is marked released by writing a paired
 * `sale_available` row referencing the same `orderId`. We skip pending rows
 * whose orderId already has a `sale_available` entry.
 */
import { and, eq, lte, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { sellerLedger, sellerBalances } from "@/db/schema";

export async function releaseDueFunds(): Promise<{ released: number; total_cents: number }> {
  const due = await db
    .select()
    .from(sellerLedger)
    .where(
      and(
        eq(sellerLedger.type, "sale_pending"),
        lte(sellerLedger.availableAt, new Date())
      )
    )
    .limit(500);

  let released = 0;
  let totalCents = 0;

  for (const row of due) {
    if (!row.orderId) continue;
    // Skip if already released for this order+seller
    const existing = await db
      .select({ id: sellerLedger.id })
      .from(sellerLedger)
      .where(
        and(
          eq(sellerLedger.sellerId, row.sellerId),
          eq(sellerLedger.orderId, row.orderId),
          eq(sellerLedger.type, "sale_available")
        )
      )
      .limit(1);
    if (existing.length > 0) continue;

    await db.insert(sellerLedger).values({
      sellerId: row.sellerId,
      orderId: row.orderId,
      type: "sale_available",
      amountCents: row.amountCents,
      description: `Released from hold for order ${row.orderId.slice(0, 8)}`,
    });
    await db
      .update(sellerBalances)
      .set({
        pendingCents: sql`${sellerBalances.pendingCents} - ${row.amountCents}`,
        availableCents: sql`${sellerBalances.availableCents} + ${row.amountCents}`,
        updatedAt: new Date(),
      })
      .where(eq(sellerBalances.sellerId, row.sellerId));

    released += 1;
    totalCents += Number(row.amountCents);
  }
  return { released, total_cents: totalCents };
}
