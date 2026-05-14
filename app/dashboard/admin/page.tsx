import Link from "next/link";
import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { products, sellerApplications, contactMessages, waitlistSignups, users } from "@/db/schema";
import { eq, count } from "drizzle-orm";

export default async function AdminHomePage() {
  await requireRole("admin");

  const [pendingProducts, pendingApps, openContacts, signups, allUsers] = await Promise.all([
    db.select({ c: count() }).from(products).where(eq(products.status, "review")),
    db.select({ c: count() }).from(sellerApplications).where(eq(sellerApplications.status, "pending")),
    db.select({ c: count() }).from(contactMessages).where(eq(contactMessages.isResolved, false)),
    db.select({ c: count() }).from(waitlistSignups),
    db.select({ c: count() }).from(users),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Admin overview</h1>
      </header>
      <ul className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <Stat label="Products in review" value={pendingProducts[0]?.c ?? 0} href="/dashboard/admin/products/" />
        <Stat label="Seller applications" value={pendingApps[0]?.c ?? 0} href="/dashboard/admin/applications/" />
        <Stat label="Open contacts" value={openContacts[0]?.c ?? 0} href="/dashboard/admin/contacts/" />
        <Stat label="Waitlist signups" value={signups[0]?.c ?? 0} />
        <Stat label="Total users" value={allUsers[0]?.c ?? 0} />
      </ul>

      <p className="text-sm text-zinc-500">
        Promote a user to seller manually via SQL on Neon: <code>UPDATE users SET role=&apos;seller&apos; WHERE email=&apos;...&apos;;</code>
      </p>
    </div>
  );
}

function Stat({ label, value, href }: { label: string; value: number; href?: string }) {
  const inner = (
    <li className="card p-5">
      <p className="text-sm text-zinc-600">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </li>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
