import type { Metadata } from "next";
import { EmailForm } from "@/components/email-form";
import { submitContact } from "@/lib/actions/forms";
import { SUPPORT_EMAIL } from "@/lib/site";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Our Support Team",
  description: "Get in touch with Stockd. Support, partnerships, press, and sellers — we read everything.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <section className="container-x py-16">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Get in touch.</h1>
          <p className="mt-4 max-w-prose text-zinc-600">
            Questions, partnerships, press, or seller applications — drop us a note. We respond within two business days.
          </p>
          <p className="mt-6 flex items-center gap-2 text-zinc-700">
            <Mail className="h-4 w-4 text-brand" />
            <a className="underline" href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          </p>
        </div>
        <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold">Send a message</h2>
          <p className="mt-1 text-sm text-zinc-600">We&rsquo;ll reply by email.</p>
          <div className="mt-6">
            <EmailForm
              action={submitContact}
              source="contact"
              buttonLabel="Send message"
              showName
              showMessage
            />
          </div>
        </div>
      </div>
    </section>
  );
}
