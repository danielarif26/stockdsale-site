import { neon } from "@neondatabase/serverless";

async function run() {
  const sql = neon(process.env.DATABASE_URL!);
  await sql.query(`ALTER TABLE "users" ALTER COLUMN "handle" DROP NOT NULL`);
  console.log("Done: handle is now nullable.");
}

run().catch((err) => { console.error(err); process.exit(1); });
