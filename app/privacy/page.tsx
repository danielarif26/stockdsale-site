import type { Metadata } from "next";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy and Data Rights",
  description: `Stockd Privacy Policy — what we collect, why we collect it, and your rights.`,
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <article className="container-x py-16">
      <div className="prose prose-tight mx-auto max-w-3xl">
        <h1>Privacy Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

        <p>
          {SITE_NAME} (&ldquo;we&rdquo;) respects your privacy. This Policy explains what we collect, why, who we share it
          with, and how to exercise your rights.
        </p>

        <h2>1. Information we collect</h2>
        <ul>
          <li><strong>Account data:</strong> name, email, password hash, country, locale.</li>
          <li><strong>Seller data:</strong> KYC documents, payout details (via Stripe Connect or PayPal), tax information where required.</li>
          <li><strong>Transaction data:</strong> orders, license deliveries, refunds, disputes.</li>
          <li><strong>Technical data:</strong> IP, user agent, device fingerprint, cookies, log events — used for fraud prevention, analytics, and security.</li>
          <li><strong>Communications:</strong> support emails, dispute messages, marketing preferences.</li>
        </ul>

        <h2>2. How we use your data</h2>
        <ul>
          <li>To provide and operate the marketplace.</li>
          <li>To process payments and payouts via our processors.</li>
          <li>To prevent fraud, abuse, and security incidents (legitimate interest).</li>
          <li>To send transactional emails (order confirmations, dispute updates) and — with consent — marketing.</li>
          <li>To meet legal obligations (tax, AML, sanctions, DMCA, court orders).</li>
        </ul>

        <h2>3. Legal bases (GDPR)</h2>
        <p>
          We process personal data under one or more of these bases: contract performance (operating your account), legal
          obligation, legitimate interests (fraud prevention, security, product improvement), and consent (marketing
          where required).
        </p>

        <h2>4. Sharing</h2>
        <p>
          We share data with vetted processors only to operate the Services: payment providers (Stripe, PayPal,
          NowPayments), identity verification (Stripe Identity, Persona), email (Resend), hosting and database (Vercel,
          Neon, Cloudflare), error and product analytics (Sentry, PostHog, Axiom). We do not sell your personal
          information.
        </p>

        <h2>5. International transfers</h2>
        <p>
          Where data is transferred outside your region, we use Standard Contractual Clauses or equivalent safeguards.
        </p>

        <h2>6. Retention</h2>
        <p>
          We retain account data for the life of your account plus the period required by law (typically up to 7 years
          for financial records). Marketing data is retained until you unsubscribe. Fraud-prevention signals may be
          retained longer where necessary to protect the platform.
        </p>

        <h2>7. Your rights</h2>
        <p>
          Depending on your jurisdiction (GDPR, UK GDPR, CCPA, LGPD, and others), you may have the right to access,
          correct, delete, port, or restrict processing of your personal data, and to opt out of certain processing. To
          exercise rights, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We respond within 30 days.
        </p>

        <h2>8. Cookies</h2>
        <p>
          We use strictly necessary cookies for sign-in and security, and — with your consent — analytics cookies. You can
          manage cookie preferences in your browser. Where required by law, we display a consent banner.
        </p>

        <h2>9. Children</h2>
        <p>
          The Services are not directed to children under 16. We do not knowingly collect data from children. Contact us
          if you believe we have such data and we will delete it.
        </p>

        <h2>10. Security</h2>
        <p>
          We protect your data with HTTPS-only transport, encrypted storage, role-based access, audit logging, and
          continuous monitoring. No system is 100% secure; if we discover a breach, we will notify affected users as
          required by law.
        </p>

        <h2>11. Changes</h2>
        <p>
          We will post updates here and notify you of material changes via email or in-app notice.
        </p>

        <h2>12. Contact</h2>
        <p>
          Questions or requests: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </div>
    </article>
  );
}
