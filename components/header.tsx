import Link from "next/link";
import { Logo } from "./logo";
import { Search, ShoppingBag, LayoutDashboard } from "lucide-react";
import { getCurrentUser } from "@/lib/session";

const NAV = [
  { href: "/browse/", label: "Marketplace" },
  { href: "/c/ai-prompts/", label: "AI" },
  { href: "/c/notion-templates/", label: "Templates" },
  { href: "/c/design-kits/", label: "Design" },
  { href: "/c/saas-deals/", label: "Deals" },
  { href: "/sell/", label: "Sell" },
];

export async function Header() {
  let user: Awaited<ReturnType<typeof getCurrentUser>> = null;
  try { user = await getCurrentUser(); } catch { user = null; }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-zinc-200/70 bg-white/75 backdrop-blur-xl">
      <div className="container-x flex h-14 items-center justify-between gap-4 sm:h-16">
        <Link href="/" className="flex items-center gap-2 text-zinc-900" aria-label="Stockd home">
          <Logo />
        </Link>

        <nav aria-label="Primary" className="hidden gap-0.5 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-900">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/browse/" className="hd-search hidden items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-[13px] text-zinc-600 backdrop-blur transition hover:bg-zinc-50 sm:flex" aria-label="Search">
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </Link>

          {user ? (
            <Link href="/dashboard/" className="btn-outline">
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/sign-in/" className="hidden text-[13px] font-medium text-zinc-700 hover:text-zinc-900 sm:inline">
                Sign in
              </Link>
              <Link href="/sign-up/" className="btn-brand">
                <ShoppingBag className="h-4 w-4" />
                Get started
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile: scrollable primary nav — desktop nav is hidden below md */}
      <nav aria-label="Primary mobile" className="border-t border-zinc-200/60 md:hidden">
        <div className="container-x flex gap-1 overflow-x-auto py-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="shrink-0 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-zinc-700 transition hover:bg-zinc-100"
            >
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
