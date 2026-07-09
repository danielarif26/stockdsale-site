import { promises as fs } from "fs";
import path from "path";

/**
 * Demo fulfillment store for Stripe card orders.
 * Instant-download fulfillment stub: the webhook marks the order delivered
 * here; real R2-backed delivery can replace this without touching the routes.
 * File lives at the project root and is gitignored.
 */
export type DemoOrder = {
  sessionId: string;
  slug: string;
  title: string;
  amountTotal: number | null;
  currency: string | null;
  email: string | null;
  status: "pending" | "delivered";
  createdAt: string;
  deliveredAt?: string;
};

const FILE = path.join(process.cwd(), ".stripe-demo-orders.json");

async function readAll(): Promise<Record<string, DemoOrder>> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    return JSON.parse(raw) as Record<string, DemoOrder>;
  } catch {
    return {};
  }
}

async function writeAll(orders: Record<string, DemoOrder>): Promise<void> {
  try {
    await fs.writeFile(FILE, JSON.stringify(orders, null, 2), "utf8");
  } catch (err) {
    // No writable filesystem (e.g. Cloudflare Workers) — non-fatal: the
    // success page falls back to querying Stripe directly.
    console.warn("[stripe-demo-store] write skipped:", err instanceof Error ? err.message : err);
  }
}

export async function recordPendingOrder(order: Omit<DemoOrder, "status" | "createdAt">): Promise<void> {
  const all = await readAll();
  all[order.sessionId] = { ...order, status: "pending", createdAt: new Date().toISOString() };
  await writeAll(all);
}

export async function markDelivered(
  sessionId: string,
  patch: Partial<Pick<DemoOrder, "email" | "amountTotal" | "currency">>,
): Promise<DemoOrder | null> {
  const all = await readAll();
  const existing = all[sessionId];
  if (!existing) return null;
  const updated: DemoOrder = {
    ...existing,
    ...patch,
    status: "delivered",
    deliveredAt: new Date().toISOString(),
  };
  all[sessionId] = updated;
  await writeAll(all);
  return updated;
}

export async function getOrder(sessionId: string): Promise<DemoOrder | null> {
  const all = await readAll();
  return all[sessionId] ?? null;
}
