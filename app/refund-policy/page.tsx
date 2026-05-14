import type { Metadata } from "next";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund & Buyer Protection",
  description: `${SITE_NAME} buyer protection policy — free escrow on every order, 14-day refund window.`,
  alternates: { canonical: "/refund-policy/" },
};

export default function RefundPage() {
  return (
    <article className="container-x py-16">
      <div className="prose prose-tight mx-auto max-w-3xl">
        <h1>Refund &amp; Buyer Protection</h1>
        <p className="text-sm text-zinc-500">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

        <p>
          Buyer protection on {SITE_NAME} is <strong>free, by default, on every order</strong>. We hold your payment in
          escrow until you confirm delivery or an automatic release window passes.
        </p>

        <h2>How escrow works</h2>
        <ul>
          <li>You pay; the seller doesn&rsquo;t receive funds yet.</li>
          <li>We hold the payment until one of: (a) you confirm delivery, (b) the auto-release window elapses, or (c) a dispute opens.</li>
          <li>Auto-release windows: 72 hours after delivery for digital files, 7 days for license keys, 14 days for services.</li>
        </ul>

        <h2>Refund window</h2>
        <p>
          You may open a dispute within <strong>14 days</strong> of delivery for any of the following reasons:
        </p>
        <ul>
          <li>Item not received.</li>
          <li>Item not as described.</li>
          <li>License key invalid, expired, or revoked.</li>
          <li>Duplicate or unauthorized charge.</li>
          <li>Fraudulent listing or seller behavior.</li>
        </ul>

        <h2>Dispute SLA</h2>
        <p>
          Once a dispute reaches admin review, our team responds within <strong>24 hours</strong>. If we miss that
          window, you receive an automatic 50% goodwill credit.
        </p>

        <h2>What gets refunded</h2>
        <ul>
          <li><strong>Item not received:</strong> full refund unless the seller can prove delivery (download log, license redemption record).</li>
          <li><strong>Not as described:</strong> partial or full refund based on the discrepancy.</li>
          <li><strong>License invalid:</strong> full refund and the key is revoked.</li>
          <li><strong>Fraud:</strong> full refund and the seller is suspended pending investigation.</li>
        </ul>

        <h2>What is not eligible</h2>
        <p>
          We cannot refund (a) requests outside the 14-day window without compelling cause, (b) buyer&rsquo;s remorse on
          fully delivered, working digital goods, or (c) chargeback claims that bypass our dispute system. Filing a
          chargeback without first opening a dispute may result in account suspension.
        </p>

        <h2>How to open a dispute</h2>
        <p>
          Sign in, go to your order, click <em>Open dispute</em>, choose a reason, and add evidence (screenshots, error
          logs). The seller has 24 hours to respond, then you have 24 hours to reply, then admin review begins.
        </p>

        <h2>Contact</h2>
        <p>
          Need help with a dispute? Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with your order ID.
        </p>
      </div>
    </article>
  );
}
