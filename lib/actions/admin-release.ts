"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/session";
import { releaseDueFunds } from "@/lib/actions/release-funds";
import { audit } from "@/lib/audit";

export async function adminReleaseFundsNow(): Promise<void> {
  const admin = await requireRole("admin");
  const result = await releaseDueFunds();
  await audit({
    actorId: admin.id,
    action: "admin.release_funds_now",
    payload: result,
  });
  revalidatePath("/dashboard/admin/payouts/");
  redirect(`/dashboard/admin/payouts/?released=${result.released}`);
}
