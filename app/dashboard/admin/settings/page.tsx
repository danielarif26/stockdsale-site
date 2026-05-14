import { requireRole } from "@/lib/session";
import { getFeeSettings, getPayoutSettings, getPayPalSettings } from "@/lib/settings";
import { saveFeeSettings, savePayoutSettings, savePayPalSettings } from "@/lib/actions/admin-settings";
import { computeFees } from "@/lib/fees";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({ searchParams }: { searchParams: { ok?: string } }) {
  await requireRole("admin");
  const [fees, payout, paypal] = await Promise.all([
    getFeeSettings(),
    getPayoutSettings(),
    getPayPalSettings(),
  ]);

  // Live calculator preview at $20.00
  const preview = computeFees(2000, fees);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Platform settings</h1>
        <p className="mt-1 text-sm text-zinc-600">Fees, payouts, PayPal toggle. Crypto wallets live in their own section.</p>
        {searchParams.ok && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900">
            Saved {searchParams.ok}.
          </div>
        )}
      </header>

      {/* Fees */}
      <section className="card p-6">
        <h2 className="text-xl font-semibold">Fees</h2>
        <p className="mt-1 text-sm text-zinc-600">Seller commission + buyer service fee. Buyer pays subtotal + fee.</p>
        <form action={saveFeeSettings} className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Seller commission %" name="sellerCommissionPct" type="number" step="0.1" defaultValue={fees.sellerCommissionPct} />
          <Field label="Buyer service fee %" name="buyerServiceFeePct" type="number" step="0.1" defaultValue={fees.buyerServiceFeePct} />
          <Field label="Buyer fee fixed (cents)" name="buyerServiceFeeFixedCents" type="number" defaultValue={fees.buyerServiceFeeFixedCents} />
          <Field label="Min buyer fee (cents)" name="minBuyerFeeCents" type="number" defaultValue={fees.minBuyerFeeCents} />
          <Field label="Max buyer fee (cents)" name="maxBuyerFeeCents" type="number" defaultValue={fees.maxBuyerFeeCents} />
          <Field label="Min commission (cents)" name="minSellerCommissionCents" type="number" defaultValue={fees.minSellerCommissionCents} />
          <button className="btn-brand md:col-span-2" type="submit">Save fees</button>
        </form>
        <div className="mt-6 rounded-2xl bg-zinc-50 p-4 text-sm">
          <p className="font-semibold">Live preview at {formatPrice(preview.subtotalCents)} subtotal</p>
          <ul className="mt-2 grid grid-cols-2 gap-1">
            <li>Buyer pays: <strong>{formatPrice(preview.buyerTotalCents)}</strong></li>
            <li>Buyer service fee: {formatPrice(preview.buyerServiceFeeCents)}</li>
            <li>Platform commission: {formatPrice(preview.platformCommissionCents)}</li>
            <li>Seller net: <strong>{formatPrice(preview.sellerNetCents)}</strong></li>
            <li>Platform revenue: <strong>{formatPrice(preview.platformRevenueCents)}</strong></li>
          </ul>
        </div>
      </section>

      {/* Payouts */}
      <section className="card p-6">
        <h2 className="text-xl font-semibold">Payouts</h2>
        <form action={savePayoutSettings} className="mt-6 grid gap-4 md:grid-cols-2">
          <Field label="Hold period (days)" name="holdDays" type="number" min="0" defaultValue={payout.holdDays} />
          <Field label="Min payout (cents)" name="minPayoutCents" type="number" defaultValue={payout.minPayoutCents} />
          <Field label="Enabled methods (comma-separated)" name="enabledMethods" defaultValue={payout.enabledMethods.join(", ")} />
          <button className="btn-brand md:col-span-2" type="submit">Save payouts</button>
        </form>
        <p className="mt-2 text-xs text-zinc-500">Methods: paypal, usdt_trc20, usdt_erc20, bank_manual, custom.</p>
      </section>

      {/* PayPal */}
      <section className="card p-6">
        <h2 className="text-xl font-semibold">PayPal</h2>
        <p className="mt-1 text-sm text-zinc-600">Optional. Off by default. Webhook handler is a stub until you implement signature verification in <code>app/api/webhooks/paypal/route.ts</code>.</p>
        <form action={savePayPalSettings} className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex items-center gap-2 text-sm">
            <input name="enabled" type="checkbox" defaultChecked={paypal.enabled} className="h-4 w-4" />
            Enable PayPal at checkout
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span>Mode</span>
            <select name="mode" defaultValue={paypal.mode} className="rounded-lg border border-zinc-300 px-3 py-2 text-sm">
              <option value="sandbox">Sandbox</option>
              <option value="live">Live</option>
            </select>
          </label>
          <button className="btn-brand md:col-span-2" type="submit">Save PayPal</button>
        </form>
        <p className="mt-3 text-xs text-zinc-500">
          Secrets (<code>PAYPAL_CLIENT_ID</code>, <code>PAYPAL_SECRET</code>) are read from environment, never stored in the DB.
        </p>
      </section>
    </div>
  );
}

function Field({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-zinc-800">{label}</span>
      <input {...rest} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30" />
    </label>
  );
}
