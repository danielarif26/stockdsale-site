"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { submitProduct, type ActionResult } from "@/lib/actions/products";

type Cat = { id: string; name: string; parentId: string | null };

export function SubmitProductForm({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  const tops = categories.filter((c) => !c.parentId);
  const subs = categories.filter((c) => c.parentId);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setResult(null);
    startTransition(async () => {
      const r = await submitProduct(fd);
      setResult(r);
      if (r.ok) {
        (e.target as HTMLFormElement).reset();
        router.push("/dashboard/seller/products/");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <Section title="Basics">
        <Field label="Product title" name="title" required minLength={4} />
        <Field label="Short subtitle" name="subtitle" maxLength={280} />
        <FieldText label="Full description (Markdown OK)" name="description" required minLength={40} rows={8} />
        <div className="grid gap-4 md:grid-cols-3">
          <Select label="Category" name="categoryId" options={tops.map((c) => ({ value: c.id, label: c.name }))} placeholder="Choose category" />
          <Select label="Subcategory (optional)" name="subcategoryId" options={subs.map((c) => ({ value: c.id, label: c.name }))} placeholder="—" />
          <Select label="Product type" name="type" required options={[
            { value: "digital_download", label: "Digital download" },
            { value: "license_key", label: "License key" },
            { value: "game_key", label: "Game key (vendor-authorized)" },
            { value: "game_topup", label: "Game top-up" },
            { value: "course", label: "Course / ebook" },
            { value: "service", label: "Digital service" },
            { value: "bundle", label: "Bundle" },
            { value: "subscription_deal", label: "SaaS deal (vendor-authorized)" },
          ]} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Brand / tool name" name="brandName" />
          <Field label="Language code" name="language" placeholder="en" maxLength={10} />
          <Field label="Region" name="region" placeholder="global" maxLength={40} />
        </div>
        <Field label="Tags (comma-separated)" name="tags" maxLength={400} />
      </Section>

      <Section title="Pricing">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Price (USD cents — 100 = $1.00)" name="priceCents" type="number" required min={99} />
          <Field label="Compare-at price (cents, optional)" name="compareAtCents" type="number" />
        </div>
      </Section>

      <Section title="Delivery">
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Delivery mode" name="deliveryMode" required options={[
            { value: "manual", label: "Manual (you deliver)" },
            { value: "external_url", label: "External URL" },
            { value: "file", label: "File (upload coming soon)" },
            { value: "license_pool", label: "License key pool" },
            { value: "service", label: "Service" },
            { value: "account", label: "Account (only if vendor-authorized)" },
          ]} />
          <Select label="Estimated delivery time" name="deliveryTimeMinutes" options={[
            { value: "0", label: "Instant" },
            { value: "5", label: "5 minutes" },
            { value: "30", label: "30 minutes" },
            { value: "60", label: "1 hour" },
            { value: "360", label: "6 hours" },
            { value: "720", label: "12 hours" },
            { value: "1440", label: "24 hours" },
            { value: "2880", label: "2 days" },
          ]} />
        </div>
        <Field label="Delivery URL (if external)" name="deliveryUrl" type="url" />
        <FieldText label="Delivery instructions (shown to buyer)" name="deliveryInstructions" rows={3} />
      </Section>

      <Section title="Warranty & refunds">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Warranty days" name="warrantyDays" type="number" min={0} defaultValue={14} />
          <Field label="Warranty terms" name="warrantyTerms" />
        </div>
        <FieldText label="Refund policy (Markdown)" name="refundPolicyMd" rows={4} />
      </Section>

      <Section title="Media">
        <Field label="Cover image URL" name="coverUrl" type="url" />
        <FieldText label="Gallery image URLs (one per line or comma-separated)" name="galleryUrls" rows={3} />
      </Section>

      <Section title="SEO">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="SEO title" name="metaTitle" maxLength={160} />
          <Field label="Meta description" name="metaDesc" maxLength={320} />
        </div>
      </Section>

      <Section title="Source &amp; legal">
        <Select label="Source type" name="sourceType" required options={[
          { value: "self_created", label: "I created this myself" },
          { value: "authorized_reseller", label: "I'm an authorized reseller" },
          { value: "vendor_approved", label: "Vendor-approved deal" },
          { value: "original_license", label: "Original license I legally hold" },
          { value: "other", label: "Other (explain below)" },
        ]} />
        <FieldText label="Attestation / source explanation" name="sourceAttestation" rows={3} />
        <label className="flex items-start gap-2 rounded-2xl bg-zinc-50 p-4 text-sm">
          <input type="checkbox" name="legalConfirm" required className="mt-0.5 h-4 w-4" />
          <span>I confirm I have the legal right to sell this product. It does not violate platform terms, copyright, or any law. No stolen accounts, shared subscriptions, or pirated software.</span>
        </label>
      </Section>

      <button className="btn-brand" type="submit" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Submit for review
      </button>
      {result && !result.ok && <p className="text-sm text-red-600">{result.error}</p>}
      {result && result.ok && <p className="text-sm text-emerald-700">{result.message}</p>}
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-3xl border border-zinc-200 bg-white p-6">
      <legend className="px-2 text-sm font-semibold tracking-wide text-zinc-500 uppercase">{title}</legend>
      {children}
    </fieldset>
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

function Select({ label, name, required, options, placeholder }: { label: string; name: string; required?: boolean; options: { value: string; label: string }[]; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <select name={name} required={required} defaultValue="" className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30">
        <option value="">{placeholder ?? "Choose…"}</option>
        {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </label>
  );
}
