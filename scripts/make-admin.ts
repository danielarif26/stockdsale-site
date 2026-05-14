import { neon } from "@neondatabase/serverless";

async function run() {
  const sql = neon(process.env.DATABASE_URL!);
  const rows = await sql`UPDATE "users" SET role='admin' WHERE email='sjaman@gmail.com' RETURNING id, email, role`;
  console.log("Updated:", rows);
}

run().catch((e) => { console.error(e); process.exit(1); });
