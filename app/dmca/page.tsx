import type { Metadata } from "next";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "DMCA / IP Policy",
  description: `${SITE_NAME} DMCA and intellectual-property policy. Submit a takedown notice.`,
  alternates: { canonical: "/dmca/" },
};

export default function DmcaPage() {
  return (
    <article className="container-x py-16">
      <div className="prose prose-tight mx-auto max-w-3xl">
        <h1>DMCA / IP Policy</h1>
        <p className="text-sm text-zinc-500">Last updated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>

        <p>
          {SITE_NAME} respects intellectual property and removes infringing listings promptly. We respond to valid takedown
          notices under the U.S. Digital Millennium Copyright Act (DMCA) and equivalent laws elsewhere.
        </p>

        <h2>Submit a takedown notice</h2>
        <p>To submit a notice, email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the subject line &ldquo;DMCA takedown&rdquo; and include:</p>
        <ol>
          <li>Your physical or electronic signature.</li>
          <li>Identification of the copyrighted work claimed to be infringed.</li>
          <li>The exact URL on stockdsale.com of the listing or content you allege is infringing.</li>
          <li>Your contact information (name, address, phone, email).</li>
          <li>A statement that you have a good-faith belief that use of the material is not authorized by the copyright owner, its agent, or the law.</li>
          <li>A statement, under penalty of perjury, that the information is accurate and that you are authorized to act on behalf of the owner.</li>
        </ol>

        <p>
          We act on clear cases within <strong>24 hours</strong>. We may notify the seller and provide a counter-notice
          mechanism as required by law.
        </p>

        <h2>Counter-notice</h2>
        <p>
          If your listing was removed in error, you may submit a counter-notice. Email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> with the subject &ldquo;DMCA counter-notice&rdquo; and
          include your contact info, the removed material&rsquo;s URL, and a statement under penalty of perjury that you
          have a good-faith belief the material was removed by mistake.
        </p>

        <h2>Repeat infringers</h2>
        <p>
          We will, in appropriate circumstances, terminate the accounts of repeat infringers.
        </p>

        <h2>Trademark and other claims</h2>
        <p>
          Trademark, right-of-publicity, and other IP claims should be sent to the same address with the relevant subject
          line and the equivalent details.
        </p>
      </div>
    </article>
  );
}
