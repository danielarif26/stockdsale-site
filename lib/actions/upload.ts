"use server";

/**
 * Issue a presigned R2 upload URL.
 * Ownership checks done here so a buyer can't presign a kyc_doc, etc.
 */
import { z } from "zod";
import { requireUser } from "@/lib/session";
import { presignUpload, type UploadKind, r2Configured } from "@/lib/r2";

const schema = z.object({
  kind: z.enum(["product_image", "payment_proof", "dispute_evidence", "kyc_doc", "delivery_file"]),
  filename: z.string().min(1).max(160),
  contentType: z.string().min(3).max(120),
  contentLength: z.coerce.number().int().positive(),
});

export type PresignResult =
  | { ok: true; uploadUrl: string; publicUrl: string | null; key: string }
  | { ok: false; error: string };

export async function getPresignedUpload(formData: FormData): Promise<PresignResult> {
  const user = await requireUser();
  if (!r2Configured) return { ok: false, error: "Upload not configured (R2 envs missing)." };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => i.message).join("; ") };
  const { kind, filename, contentType, contentLength } = parsed.data;

  const role = (user as { role?: string }).role ?? "buyer";

  // Ownership rules per kind
  if (kind === "product_image" && role !== "seller" && role !== "admin") {
    return { ok: false, error: "Only sellers can upload product images." };
  }
  if (kind === "delivery_file" && role !== "seller" && role !== "admin") {
    return { ok: false, error: "Only sellers can upload delivery files." };
  }
  if (kind === "kyc_doc" && role !== "seller" && role !== "admin") {
    return { ok: false, error: "Only sellers can upload KYC docs." };
  }
  // payment_proof and dispute_evidence are buyer/seller-facing; allowed for any authed user.

  try {
    const res = await presignUpload({
      kind: kind as UploadKind,
      ownerId: user.id,
      filename,
      contentType,
      contentLength,
    });
    return { ok: true, uploadUrl: res.uploadUrl, publicUrl: res.publicUrl, key: res.key };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}
