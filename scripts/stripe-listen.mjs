/**
 * Local webhook harness for TEST-mode verification.
 * - Reads STRIPE_SECRET_KEY from .env.local (never printed)
 * - Fetches this listen session's signing secret via `stripe listen --print-secret`
 * - Persists STRIPE_WEBHOOK_SECRET back into .env.local so the dev server verifies signatures
 * - Runs `stripe listen --forward-to localhost:$PORT/api/stripe-webhook/` with all
 *   key material masked in console output
 *
 * Usage: PORT=3000 node scripts/stripe-listen.mjs
 */
import { readFileSync, writeFileSync } from "fs";
import { spawnSync, spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const envPath = path.join(root, ".env.local");
const port = process.env.PORT || "3000";

const mask = (s) => String(s).replace(/(sk|pk|rk)_(test|live)_[A-Za-z0-9]+/g, "$1_$2_[masked]").replace(/whsec_[A-Za-z0-9]+/g, "whsec_[masked]");

const env = Object.fromEntries(
  readFileSync(envPath, "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);

const key = env.STRIPE_SECRET_KEY;
if (!key) {
  console.error("STRIPE_SECRET_KEY missing in .env.local");
  process.exit(1);
}
if (key.startsWith("sk_live_")) {
  console.error("Refusing to run the test harness with a LIVE key.");
  process.exit(1);
}

// 1. This CLI session's webhook signing secret
const sec = spawnSync("stripe", ["listen", "--api-key", key, "--print-secret"], { encoding: "utf8" });
const whsec = (sec.stdout || "").trim();
if (!whsec.startsWith("whsec_")) {
  console.error("Could not obtain webhook signing secret:", mask(sec.stderr || sec.stdout || "no output"));
  process.exit(1);
}

// 2. Persist it for the dev server (replace any existing line)
const lines = readFileSync(envPath, "utf8").split("\n").filter((l) => !l.startsWith("STRIPE_WEBHOOK_SECRET="));
while (lines.length && lines[lines.length - 1] === "") lines.pop();
lines.push(`STRIPE_WEBHOOK_SECRET=${whsec}`, "");
writeFileSync(envPath, lines.join("\n"), "utf8");
console.log("webhook signing secret stored in .env.local (masked): whsec_[masked]");

// 3. Forward events
const forwardTo = `http://localhost:${port}/api/stripe-webhook/`;
console.log("forwarding Stripe TEST events to", forwardTo);
const child = spawn("stripe", ["listen", "--api-key", key, "--forward-to", forwardTo], { stdio: ["ignore", "pipe", "pipe"] });
child.stdout.on("data", (d) => process.stdout.write(mask(d.toString())));
child.stderr.on("data", (d) => process.stderr.write(mask(d.toString())));
child.on("exit", (c) => process.exit(c ?? 0));
