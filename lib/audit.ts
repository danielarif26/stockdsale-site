/**
 * Audit log helper.
 * Call from any server action that mutates trusted state.
 *
 *   await audit({ actorId, action: "product.approved", targetType: "product", targetId, payload: {...} });
 */
import { headers } from "next/headers";
import { db } from "@/db/client";
import { auditLog } from "@/db/schema";

export type AuditInput = {
  actorId?: string | null;
  action: string;
  targetType?: string | null;
  targetId?: string | null;
  payload?: object | null;
};

export async function audit(input: AuditInput): Promise<void> {
  let ip: string | null = null;
  let ua: string | null = null;
  try {
    const h = await headers();
    ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null;
    ua = h.get("user-agent") ?? null;
  } catch {}
  try {
    await db.insert(auditLog).values({
      actorId: input.actorId ?? null,
      action: input.action,
      targetType: input.targetType ?? null,
      targetId: input.targetId ?? null,
      payload: (input.payload ?? {}) as object,
      ip: ip ?? undefined,
      ua,
    });
  } catch (err) {
    console.error("[audit] failed", err, input);
  }
}
