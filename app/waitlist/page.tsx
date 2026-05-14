import type { Metadata } from "next";
import { EmailForm } from "@/components/email-form";
import { submitWaitlist } from "@/lib/actions/forms";
import { ShieldCheck, Sparkles, Tag } from "lucide-react";

export const metadata: Metadata = {
  title: "Early access waitlist",
  description: "Get early access to Stockd, founding-buyer perks, and a 20% off launch coupon.",
  alternates: { canonical: "/waitlist/" },
};

export default function WaitlistPage() {
  return (
    <section className="container-x py-16">
      <div className="grid gap-12 md:grid-cols-2 md:items-center">
        <div>
          <span className="chip">
            <Sparkles className="h-3.5 w-3.5 text-brand" /> Early access
          </span>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Get in early. Get rewarded.
          </h1>
          <p className="mt-4 max-w-prose text-lg text-zinc-600">
            Stockd opens to the public soon. Join the waitlist for first-day access, founding-buyer perks, and a launch-week
            <strong className="text-zinc-900"> 20% off coupon</strong>.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-zinc-700">
            <li className="flex items-center gap-2"><Tag className="h-4 w-4 text-brand" /> 20% off launch-week coupon</li>
            <li className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand" /> Free buyer protection on day one</li>
            <li className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-brand" /> Priority access to founding-seller drops</li>
          </ul>
        </div>

        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold">Join the waitlist</h2>
          <p className="mt-1 text-sm text-zinc-600">We&rsquo;ll email when the marketplace opens.</p>
          <div className="mt-6">
            <EmailForm action={submitWaitlist} source="waitlist" buttonLabel="Reserve my spot" />
          </div>
        </div>
      </div>
    </section>
  );
}
