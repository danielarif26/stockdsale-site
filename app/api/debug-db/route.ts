import { NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export const runtime = "nodejs";

export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  const masked = url.replace(/:([^@]+)@/, ":***@");
  try {
    const sql = neon(url);
    const rows = await sql`SELECT version(), current_database()`;
    // Try inserting a test user to catch constraint errors
    try {
      await sql`
        INSERT INTO "users" (id, email, name, email_verified, role, is_banned, loyalty_points, created_at, updated_at)
        VALUES (
          gen_random_uuid(),
          'debugtest@example.com',
          'Debug Test',
          false,
          'buyer',
          false,
          0,
          now(),
          now()
        )
        ON CONFLICT (email) DO NOTHING
      `;
      return NextResponse.json({ ok: true, db: rows[0], url: masked, insertTest: "ok" });
    } catch (insertErr: unknown) {
      return NextResponse.json({ ok: false, db: rows[0], url: masked, insertError: String(insertErr) }, { status: 200 });
    }
  } catch (err: unknown) {
    return NextResponse.json({ ok: false, error: String(err), url: masked }, { status: 200 });
  }
}
