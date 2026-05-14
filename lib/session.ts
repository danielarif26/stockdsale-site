/**
 * Server-side helpers for fetching the current user + role-gating actions.
 */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type Role = "buyer" | "seller" | "admin" | "support";

export async function getSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch {
    return null;
  }
}

export async function getCurrentUser() {
  const s = await getSession();
  return s?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireUser();
  const role = (user as { role?: Role }).role ?? "buyer";
  if (!roles.includes(role)) redirect("/dashboard");
  return user;
}

export function isAdminEmail(email: string | undefined | null) {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
