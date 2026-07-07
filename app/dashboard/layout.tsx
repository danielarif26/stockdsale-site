import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { DashboardNav } from "@/components/dashboard-nav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const role = ((user as { role?: string }).role ?? "buyer") as
    | "buyer"
    | "seller"
    | "admin"
    | "support";

  return (
    <div className="flex flex-col md:flex-row">
      <DashboardNav role={role} />
      <div className="flex-1 p-6 md:p-8">{children}</div>
    </div>
  );
}
