import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { sellers, kycDocuments } from "@/db/schema";
import { requireRole } from "@/lib/session";
import { submitVerification } from "@/lib/actions/verification";
import { FileUploader } from "@/components/file-uploader";

export const dynamic = "force-dynamic";

export default async function VerificationPage({ searchParams }: { searchParams: { ok?: string } }) {
  const user = await requireRole("seller", "admin");
  const seller = (await db.select().from(sellers).where(eq(sellers.userId, user.id)).limit(1))[0];
  if (!seller) {
    return <p className="text-sm text-zinc-600">Create your seller profile first at /dashboard/seller/.</p>;
  }
  const docs = await db.select().from(kycDocuments).where(eq(kycDocuments.sellerId, seller.id)).limit(20);

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Seller verification</h1>
        <p className="mt-1 text-sm text-zinc-600">
          Status: <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-semibold">{seller.kycStatus}</span>
        </p>
        {seller.kycAdminNote && (
          <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
            Admin note: {seller.kycAdminNote}
          </p>
        )}
      </header>

      {searchParams.ok === "submitted" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
          Submitted for review.
        </div>
      )}

      <form action={submitVerification} className="space-y-4 card p-6">
        <h2 className="text-lg font-semibold">Submit / update verification</h2>
        <Field label="Legal name" name="legalName" required defaultValue={seller.legalName ?? ""} />
        <Field label="Business name (optional)" name="businessName" defaultValue={seller.businessName ?? ""} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Country" name="kycCountry" required defaultValue={seller.kycCountry ?? ""} />
          <Field label="Email for KYC contact" name="kycEmail" type="email" required defaultValue={seller.kycEmail ?? ""} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Preferred payout method" name="kycPayoutMethod" required
            options={[
              { value: "paypal", label: "PayPal" },
              { value: "usdt_trc20", label: "USDT TRC20" },
              { value: "usdt_erc20", label: "USDT ERC20" },
              { value: "bank_manual", label: "Bank (manual)" },
              { value: "custom", label: "Other" },
            ]}
            defaultValue={seller.kycPayoutMethod ?? ""}
          />
          <Field label="Payout address / email" name="kycPayoutAddress" required defaultValue={seller.kycPayoutAddress ?? ""} />
        </div>
        <Field label="Website / social URL (optional)" name="kycSocialUrl" type="url" defaultValue={seller.kycSocialUrl ?? ""} />
        <FieldText label="Source-of-product attestation" name="kycProofSource" rows={3} defaultValue={seller.kycProofSource ?? ""} />

        <FileUploader kind="kyc_doc" name="docUrls" label="ID or business documents (optional)" accept="image/*,.pdf" multiple />

        <button type="submit" className="btn-brand">Submit for review</button>
      </form>

      {docs.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">Existing documents</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {docs.map((d) => (
              <li key={d.id} className="break-all rounded-lg bg-zinc-50 p-2 font-mono text-xs">{d.url}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <input {...rest} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
    </label>
  );
}
function FieldText(props: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  const { label, ...rest } = props;
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <textarea {...rest} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
    </label>
  );
}
function Select({ label, name, required, options, defaultValue }: { label: string; name: string; required?: boolean; options: { value: string; label: string }[]; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <select name={name} required={required} defaultValue={defaultValue ?? ""} className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30">
        <option value="">Choose…</option>
        {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </label>
  );
}
