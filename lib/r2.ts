/**
 * Cloudflare R2 — S3-compatible object storage.
 *
 * Uses presigned PUT URLs (client uploads directly to R2; no proxying through the app).
 * Public reads go through R2_PUBLIC_BASE (set up an R2 custom domain for that).
 *
 * Required env:
 *   R2_ACCOUNT_ID
 *   R2_ACCESS_KEY_ID
 *   R2_SECRET_ACCESS_KEY
 *   R2_BUCKET
 *   R2_PUBLIC_BASE   (e.g. https://files.stockdsale.com — only used to build public URLs)
 */
import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "node:crypto";

const accountId = process.env.R2_ACCOUNT_ID;
const accessKeyId = process.env.R2_ACCESS_KEY_ID;
const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
const bucket = process.env.R2_BUCKET ?? "stockdsale-files";
const publicBase = process.env.R2_PUBLIC_BASE ?? "";

export const r2Configured = Boolean(accountId && accessKeyId && secretAccessKey);

let _client: S3Client | null = null;
function client() {
  if (_client) return _client;
  if (!r2Configured) throw new Error("R2 is not configured (set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY)");
  _client = new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: accessKeyId!, secretAccessKey: secretAccessKey! },
  });
  return _client;
}

const ALLOWED_IMAGE = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);
const ALLOWED_DOC = new Set(["application/pdf"]);
const ALLOWED_DELIVERY = new Set([
  "application/zip",
  "application/x-zip-compressed",
  "application/octet-stream",
  "application/pdf",
  "text/plain",
  ...ALLOWED_IMAGE,
]);

export type UploadKind = "product_image" | "payment_proof" | "dispute_evidence" | "kyc_doc" | "delivery_file";

const RULES: Record<UploadKind, { maxBytes: number; allowed: Set<string>; isPublic: boolean }> = {
  product_image: { maxBytes: 5 * 1024 * 1024, allowed: ALLOWED_IMAGE, isPublic: true },
  payment_proof: { maxBytes: 5 * 1024 * 1024, allowed: ALLOWED_IMAGE, isPublic: false },
  dispute_evidence: { maxBytes: 10 * 1024 * 1024, allowed: new Set([...ALLOWED_IMAGE, ...ALLOWED_DOC]), isPublic: false },
  kyc_doc: { maxBytes: 10 * 1024 * 1024, allowed: new Set([...ALLOWED_IMAGE, ...ALLOWED_DOC]), isPublic: false },
  delivery_file: { maxBytes: 100 * 1024 * 1024, allowed: ALLOWED_DELIVERY, isPublic: false },
};

export type PresignInput = {
  kind: UploadKind;
  ownerId: string; // user id; namespaces the key so cross-tenant uploads can't collide
  filename: string;
  contentType: string;
  contentLength: number;
};

export type PresignedUpload = {
  uploadUrl: string; // PUT here from the browser
  publicUrl: string | null; // null for private kinds
  key: string;
  expiresIn: number;
};

export async function presignUpload(input: PresignInput): Promise<PresignedUpload> {
  const rule = RULES[input.kind];
  if (!rule) throw new Error("unknown upload kind");
  if (!rule.allowed.has(input.contentType)) throw new Error(`content type ${input.contentType} not allowed`);
  if (input.contentLength <= 0 || input.contentLength > rule.maxBytes) {
    throw new Error(`file size out of range (max ${rule.maxBytes} bytes)`);
  }

  const random = crypto.randomBytes(8).toString("hex");
  const safeName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  const key = `${input.kind}/${input.ownerId}/${Date.now()}-${random}-${safeName}`;

  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: input.contentType,
    ContentLength: input.contentLength,
  });
  const uploadUrl = await getSignedUrl(client(), cmd, { expiresIn: 60 * 10 });
  const publicUrl = rule.isPublic && publicBase ? `${publicBase}/${key}` : null;

  return { uploadUrl, publicUrl, key, expiresIn: 60 * 10 };
}

export async function presignDownload(key: string, expiresIn = 60 * 10): Promise<string> {
  const cmd = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(client(), cmd, { expiresIn });
}
