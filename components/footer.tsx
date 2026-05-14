import Link from "next/link";
import { Logo } from "./logo";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

const COLS = [
  {
    title: "Marketplace",
    links: [
      { href: "/browse/", label: "Browse all" },
      { href: "/c/ai-prompts/", label: "AI Prompts" },
      { href: "/c/notion-templates/", label: "Notion Templates" },
      { href: "/c/design-kits/", label: "Design Kits" },
      { href: "/c/code-packs/", label: "Code Packs" },
      { href: "/c/courses/", label: "Courses & Ebooks" },
      { href: "/c/saas-deals/", label: "SaaS Deals" },
      { href: "/c/services/", label: "Digital Services" },
    ],
  },
  {
    title: "Sellers",
    links: [
      { href: "/sell/", label: "Start selling" },
      { href: "/waitlist/", label: "Founding seller waitlist" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about/", label: "About" },
      { href: "/contact/", label: "Contact" },
      { href: "/waitlist/", label: "Early access" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms/", label: "Terms of Service" },
      { href: "/privacy/", label: "Privacy Policy" },
      { href: "/refund-policy/", label: "Refund & Buyer Protection" },
      { href: "/dmca/", label: "DMCA / IP Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-200 bg-zinc-50">
      <div className="container-x py-12">
        <div className="grid gap-10 md:grid-cols-5">
          <div className="md:col-span-1">
            <Link href="/" aria-label={`${SITE_NAME} home`}>
              <Logo />
            </Link>
            <p className="mt-3 max-w-xs text-sm text-zinc-600">
              The trusted marketplace for digital goods. Free buyer protection on every order.
            </p>
            <p className="mt-4 text-sm text-zinc-600">
              Support:{" "}
              <a className="underline hover:text-zinc-900" href={`mailto:${SUPPORT_EMAIL}`}>
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>
          {COLS.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold text-zinc-900">{col.title}</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-zinc-600 hover:text-zinc-900">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
          <p>Stockd never lists stolen accounts, shared subscriptions, or pirated software.</p>
        </div>
      </div>
    </footer>
  );
}
