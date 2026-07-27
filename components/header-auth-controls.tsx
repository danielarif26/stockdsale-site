"use client";

import Link from "next/link";
import { LayoutDashboard, ShoppingBag } from "lucide-react";
import { useSession } from "@/lib/auth-client";

export function HeaderAuthControls() {
  const { data: session } = useSession();

  if (session?.user) {
    return (
      <Link href="/dashboard/" className="btn-outline">
        <LayoutDashboard className="h-4 w-4" />
        Dashboard
      </Link>
    );
  }

  return (
    <>
      <Link href="/sign-in/" className="hidden text-[13px] font-medium text-zinc-700 hover:text-zinc-900 sm:inline">
        Sign in
      </Link>
      <Link href="/sign-up/" className="btn-brand">
        <ShoppingBag className="h-4 w-4" />
        Get started
      </Link>
    </>
  );
}
