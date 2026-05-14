/**
 * Postgres client + Drizzle wrapper.
 * Reuses one connection across HMR in dev to prevent connection storms.
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;

const globalForDb = globalThis as unknown as { _pg?: ReturnType<typeof postgres> };

function makeClient() {
  if (!url) {
    // Throwing on access (not import) so static SEO pages still build without DB envs.
    return new Proxy({} as ReturnType<typeof postgres>, {
      get() {
        throw new Error(
          "DATABASE_URL is not set. Configure it in .env.local before using db features."
        );
      },
    });
  }
  return postgres(url, {
    max: 10,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // Neon pooled mode rejects prepared statements
  });
}

const client = globalForDb._pg ?? makeClient();
if (process.env.NODE_ENV !== "production" && url) globalForDb._pg = client;

export const db = drizzle(client, { schema });
export type Db = typeof db;
export { schema };
