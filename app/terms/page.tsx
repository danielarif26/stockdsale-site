import type { Metadata } from "next";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Understand your rights and responsibilities on Stockd, including rules for accounts, permitted listings, buyer protection, payments, and disputes.`,
  alternates: { canonical: "/terms/" },
};

export default function TermsPage() {
  return (
    <article className="container-x py-16">
      <div className="prose prose-tight mx-auto max-w-3xl">
        <h1>Terms of Service</h1>
        <p className="text-sm text-zinc-500">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

        <p>
          Welcome to {SITE_NAME} (&ldquo;{SITE_NAME},&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;). These Terms of
          Service (&ldquo;Terms&rdquo;) govern your access to and use of stockdsale.com (the &ldquo;Site&rdquo;) and the
          marketplace services offered through it (together, the &ldquo;Services&rdquo;). By using the Services you agree to
          these Terms.
        </p>

        <h2>1. Eligibility</h2>
        <p>
          You must be at least 18 years old (or the age of majority in your jurisdiction) to use the Services. By using the
          Services you represent that you meet this requirement and have the legal capacity to enter into these Terms.
        </p>

        <h2>2. Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your account credentials and for all activity under
          your account. Notify us immediately at <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> if you suspect
          unauthorized use.
        </p>

        <h2>3. The marketplace</h2>
        <p>
          {SITE_NAME} is a marketplace for digital goods. Sellers list and sell digital products; buyers purchase those
          products. Unless explicitly stated, {SITE_NAME} is not the seller of items listed by independent sellers.
        </p>

        <h2>4. Permitted listings</h2>
        <p>The marketplace supports legitimate digital products only, including:</p>
        <ul>
          <li>Creator-made templates, prompts, plugins, themes, ebooks, courses, AI workflows, design kits, and code packs.</li>
          <li>Vendor-authorized software licenses, lifetime deals, and SaaS resale where the rights-holder explicitly permits resale.</li>
          <li>Digital services and custom work.</li>
        </ul>

        <h2>5. Prohibited listings</h2>
        <p>You may not list or sell, and we will remove and may permanently ban accounts that attempt to list:</p>
        <ul>
          <li>Stolen, hacked, or fraudulently obtained accounts of any kind.</li>
          <li>Shared subscription seats sold to non-household users.</li>
          <li>Cracked, pirated, or otherwise unauthorized software.</li>
          <li>Unauthorized API tokens, credentials, or access methods to third-party services.</li>
          <li>Account farming or boosting services that violate the host platform&rsquo;s terms.</li>
          <li>Items that violate applicable law, the platform of origin&rsquo;s terms of service, or third-party intellectual property rights.</li>
        </ul>

        <h2>6. Buyer protection (free, by default)</h2>
        <p>
          Every purchase on {SITE_NAME} is covered by free buyer protection. Funds are held in escrow until the buyer
          confirms delivery or an automatic release window passes. Buyers may open disputes within 14 days of delivery.
          See our <a href="/refund-policy/">Refund &amp; Buyer Protection Policy</a> for full terms.
        </p>

        <h2>7. Fees</h2>
        <p>
          Buyers pay listed prices plus any applicable taxes and payment processor fees. Sellers pay a commission on each
          sale (10% default, 7% on Pro plan), plus pass-through payment processor fees. Subscription fees apply to optional
          seller plans. We do not mark up payment processing.
        </p>

        <h2>8. Payments and payouts</h2>
        <p>
          Payments are processed by third-party providers (Stripe, PayPal, NowPayments). Payouts to sellers are made via
          Stripe Connect, PayPal, or supported crypto rails after a hold period. Payouts may be delayed pending dispute
          resolution or risk review.
        </p>

        <h2>9. Taxes</h2>
        <p>
          Sellers are responsible for determining and collecting any applicable taxes on their sales, except where
          {" "}{SITE_NAME} is required by law to collect on the seller&rsquo;s behalf (e.g., certain VAT/GST regimes).
        </p>

        <h2>10. User content</h2>
        <p>
          You retain ownership of content you submit. You grant {SITE_NAME} a worldwide, non-exclusive, royalty-free
          license to host, display, reproduce, and distribute that content for the purpose of operating and promoting the
          Services.
        </p>

        <h2>11. Intellectual property</h2>
        <p>
          You may not list content that infringes third-party rights. We respond to valid takedown notices in line with
          applicable law (DMCA in the United States and equivalent regimes elsewhere). See our{" "}
          <a href="/dmca/">DMCA / IP Policy</a>.
        </p>

        <h2>12. Acceptable use</h2>
        <p>You agree not to: misuse the Services, attempt to gain unauthorized access, scrape or copy our database, send
          spam, harass other users, manipulate ratings or reviews, or abuse referral, affiliate, or coupon mechanics.</p>

        <h2>13. Termination</h2>
        <p>
          We may suspend or terminate accounts that violate these Terms, with or without notice in cases of fraud, abuse,
          or risk to other users.
        </p>

        <h2>14. Disclaimers</h2>
        <p>
          The Services are provided &ldquo;as is&rdquo; and &ldquo;as available.&rdquo; To the maximum extent permitted by
          law, {SITE_NAME} disclaims all warranties, express or implied, including merchantability, fitness for a
          particular purpose, and non-infringement.
        </p>

        <h2>15. Limitation of liability</h2>
        <p>
          To the maximum extent permitted by law, {SITE_NAME} will not be liable for any indirect, incidental, special, or
          consequential damages, or for lost profits, revenue, or data, arising from use of the Services. Our aggregate
          liability for any claim shall not exceed the greater of (a) the amount you paid {SITE_NAME} in the 12 months
          before the claim, or (b) USD $100.
        </p>

        <h2>16. Indemnification</h2>
        <p>
          You agree to indemnify and hold {SITE_NAME} harmless from any claim arising from your breach of these Terms,
          your content, or your misuse of the Services.
        </p>

        <h2>17. Governing law</h2>
        <p>
          These Terms are governed by the laws of the jurisdiction in which {SITE_NAME} is established, without regard to
          conflict-of-law principles. Disputes will be resolved in the competent courts of that jurisdiction, except where
          mandatory consumer-protection law provides otherwise.
        </p>

        <h2>18. Changes</h2>
        <p>
          We may update these Terms. Material changes will be announced on the Site. Continued use of the Services after
          changes take effect constitutes acceptance of the updated Terms.
        </p>

        <h2>19. Contact</h2>
        <p>
          Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </div>
    </article>
  );
}
