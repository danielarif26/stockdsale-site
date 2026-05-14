/**
 * Vercel cron (or any external scheduler) hits this route once a day.
 *
 * Auth model: header `x-cron-secret: <CRON_SECRET>` OR Vercel's built-in `Authorization: Bearer <CRON_SECRET>`.
 *
 * Add to vercel.json:
 *   { "crons": [{ "path": "/api/cron/release-funds", "schedule": "0 * * * *" }] }
 */
import { NextResponse, type NextRequest } from "next/server";
import { releaseDueFunds } from "@/lib/actions/release-funds";
import { audit } from "@/lib/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const header = req.headers.get("x-cron-secret");
  const bearer = req.headers.get("authorization");
  return header === secret || bearer === `Bearer ${secret}`;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const result = await releaseDueFunds();
  await audit({ action: "cron.release_funds", payload: result });
  return NextResponse.json({ ok: true, ...result });
}

export const POST = GET;
