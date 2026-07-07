import type { Metadata } from "next";
import Link from "next/link";
import { EmailForm } from "@/components/email-form";
import { submitSellerApplication } from "@/lib/actions/forms";
import { Check, Coins, Zap, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Start selling on Stockd",
  description:
    "Sell digital goods on Stockd. 10% commission (7% on Pro). Free analytics, free storefront, AI-powered listings, fast Stripe payouts.",
  alternates: { canonical: "/sell/" },
};

const PERKS = [
  { icon: Coins, title: "Keep more of every sale", body: "10% commission default — drops to 7% on Pro plan." },
  { icon: Zap, title: "Fast payouts", body: "Stripe Connect Express in 90+ countries. Default 7-day hold, 3 days for Tier 2 sellers." },
  { icon: ShieldCheck, title: "Trust by default", body: "Free buyer protection means buyers convert. You get fewer chargebacks." },
  { icon: Sparkles, title: "AI listing assistant", body: "Auto-drafted SEO title, description, and FAQ from your product upload." },
];

export default function SellPage() {
  return (
    <>
      <section className="border-b border-zinc-200 bg-paper">
        <div className="container-x py-16">
          <span className="chip">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> Founding sellers — first 100 get free Pro for 12 months
          </span>
          <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Start selling digital goods on Stockd.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-600">
            Lower fees. Faster payouts. A storefront that&rsquo;s actually yours. Built by people who got tired of legacy
            digital marketplaces.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/waitlist/" className="btn-brand">Apply for founding seller</Link>
            <Link href="#fees" className="btn-outline">See fees & terms</Link>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <ul className="grid gap-6 md:grid-cols-2">
          {PERKS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="card p-6">
              <Icon className="h-6 w-6 text-brand" />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-zinc-600">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="fees" className="border-y border-zinc-200 bg-paper">
        <div className="container-x py-16">
          <p className="eyebrow">Pricing</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">Fees, plain English.</h2>
          <p className="mt-2 max-w-2xl text-zinc-600">
            What you pay. What you don&rsquo;t. Nothing hidden.
          </p>

          <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Commission</th>
                  <th className="px-4 py-3">Payment fees</th>
                  <th className="px-4 py-3">Storefront</th>
                  <th className="px-4 py-3">API + bulk upload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200">
                <tr>
                  <td className="px-4 py-4 font-semibold">Free</td>
                  <td className="px-4 py-4">10%</td>
                  <td className="px-4 py-4">Pass-through</td>
                  <td className="px-4 py-4">✓</td>
                  <td className="px-4 py-4 text-zinc-400">—</td>
                </tr>
                <tr className="bg-emerald-50/40">
                  <td className="px-4 py-4 font-semibold">Pro — $19/mo</td>
                  <td className="px-4 py-4">7%</td>
                  <td className="px-4 py-4">Pass-through</td>
                  <td className="px-4 py-4">✓ + custom domain</td>
                  <td className="px-4 py-4">✓</td>
                </tr>
                <tr>
                  <td className="px-4 py-4 font-semibold">Studio — $49/mo</td>
                  <td className="px-4 py-4">7%</td>
                  <td className="px-4 py-4">Pass-through</td>
                  <td className="px-4 py-4">✓ + analytics + 2 seats</td>
                  <td className="px-4 py-4">✓ + AI listing credits</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ul className="mt-8 grid gap-3 text-sm text-zinc-700 md:grid-cols-2">
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-brand" /> Payment processing is pass-through (Stripe ~2.9% + 30¢, PayPal ~3.49%, crypto ~1%).</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-brand" /> No listing fees, no surprise withdrawals, no &ldquo;featured&rdquo; coercion.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-brand" /> Refund cost is split — you eat the refund + 50% of payment fee, we eat the other 50%.</li>
            <li className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 text-brand" /> Pro / Studio cancellable any time, no annual lock-in.</li>
          </ul>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Founding sellers — apply now</h2>
            <p className="mt-3 text-zinc-600">
              The first 100 approved sellers get <strong>free Pro for 12 months</strong> + a featured slot on the homepage during
              launch week + a $200 migration bounty if you bring 10+ products from another platform.
            </p>
            <p className="mt-3 text-zinc-600">
              Tell us about your products. We&rsquo;ll respond within 2 business days.
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="text-lg font-semibold">Apply for founding seller</h3>
            <p className="mt-1 text-sm text-zinc-600">No fee to apply.</p>
            <div className="mt-6">
              <EmailForm
                action={submitSellerApplication}
                source="seller-application"
                buttonLabel="Apply"
                showName
                showMessage
                placeholder="your@email.com"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
