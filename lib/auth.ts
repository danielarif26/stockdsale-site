/**
 * BetterAuth configuration.
 * Email/password + Google OAuth (optional). Sessions live in `sessions` table.
 *
 * Server use only (`import { auth } from "@/lib/auth"`).
 */
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db, schema } from "@/db/client";

const baseURL = process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const secret = process.env.BETTER_AUTH_SECRET ?? "dev-only-insecure-secret-change-me";

const google =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      }
    : undefined;

const trustedOrigins = [
  baseURL,
  "https://stockdsale.com",
  "https://www.stockdsale.com",
  "https://stockdsale-site-sjaman-9056s-projects.vercel.app",
];

export const auth = betterAuth({
  baseURL,
  secret,
  trustedOrigins,
  advanced: {
    database: {
      generateId: () => crypto.randomUUID(),
    },
  },
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // flip to true once email is configured
    minPasswordLength: 8,
  },
  socialProviders: google ? { google } : {},
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days
    updateAge: 60 * 60 * 24, // refresh once per day
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },
  user: {
    additionalFields: {
      handle: { type: "string", required: false, input: false, defaultValue: null },
      role: { type: "string", required: false, input: false, defaultValue: "buyer" },
      isBanned: { type: "boolean", required: false, input: false, defaultValue: false },
      country: { type: "string", required: false, input: false, defaultValue: null },
      locale: { type: "string", required: false, input: false, defaultValue: "en" },
      loyaltyPoints: { type: "number", required: false, input: false, defaultValue: 0 },
    },
  },
});

export type Auth = typeof auth;
