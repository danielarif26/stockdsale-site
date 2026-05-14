import Link from "next/link";
import { SignOutButton } from "./sign-out-button";
import {
  ShoppingBag, Package, ShieldCheck, Store, LayoutDashboard, Wallet,
  Settings, Bitcoin, Coins, FolderTree, Gavel,
} from "lucide-react";

type Role = "buyer" | "seller" | "admin" | "support";

const COMMON = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/orders/", label: "My orders", icon: ShoppingBag },
];
const SELLER = [
  { href: "/dashboard/seller/", label: "Seller hub", icon: Store },
  { href: "/dashboard/seller/products/", label: "My products", icon: Package },
  { href: "/dashboard/seller/payouts/", label: "Wallet & payouts", icon: Wallet },
  { href: "/dashboard/seller/verification/", label: "Verification", icon: ShieldCheck },
];
const ADMIN = [
  { href: "/dashboard/admin/", label: "Admin", icon: ShieldCheck },
  { href: "/dashboard/admin/products/", label: "Product queue", icon: Package },
  { href: "/dashboard/admin/sellers/", label: "Sellers & KYC", icon: Store },
  { href: "/dashboard/admin/categories/", label: "Categories", icon: FolderTree },
  { href: "/dashboard/admin/settings/", label: "Settings & fees", icon: Settings },
  { href: "/dashboard/admin/crypto-wallets/", label: "Crypto wallets", icon: Bitcoin },
  { href: "/dashboard/admin/crypto-payments/", label: "Crypto payments", icon: Coins },
  { href: "/dashboard/admin/payouts/", label: "Payouts", icon: Wallet },
  { href: "/dashboard/admin/disputes/", label: "Disputes", icon: Gavel },
  { href: "/dashboard/admin/applications/", label: "Seller apps", icon: Store },
  { href: "/dashboard/admin/contacts/", label: "Contacts", icon: ShoppingBag },
];

export function DashboardNav({ role }: { role: Role }) {
  const links = [
    ...COMMON,
    ...(role === "seller" || role === "admin" ? SELLER : []),
    ...(role === "admin" ? ADMIN : []),
  ];
  return (
    <aside className="border-r border-zinc-200/80 bg-zinc-50/60 p-4 backdrop-blur md:min-h-[calc(100dvh-64px)] md:w-64">
      <nav className="space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-zinc-700 transition hover:bg-white hover:text-zinc-900 hover:shadow-sm"
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-8 border-t border-zinc-200/80 pt-4">
        <SignOutButton />
      </div>
    </aside>
  );
}
