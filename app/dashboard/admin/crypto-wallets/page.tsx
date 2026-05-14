import { requireRole } from "@/lib/session";
import { db } from "@/db/client";
import { cryptoWallets } from "@/db/schema";
import { asc } from "drizzle-orm";
import { createCryptoWallet, toggleCryptoWallet, deleteCryptoWallet } from "@/lib/actions/crypto-wallets";

export const dynamic = "force-dynamic";

export default async function AdminCryptoWalletsPage() {
  await requireRole("admin");
  const rows = await db.select().from(cryptoWallets).orderBy(asc(cryptoWallets.sortOrder), asc(cryptoWallets.label));

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Crypto wallets</h1>
        <p className="mt-1 text-sm text-zinc-600">Add wallet addresses for buyer payments. Every payment goes to the platform first; sellers receive after settlement.</p>
      </header>

      <section className="card p-6">
        <h2 className="text-lg font-semibold">Add wallet</h2>
        <form action={createCryptoWallet} className="mt-4 grid gap-4 md:grid-cols-2">
          <Inp name="label" label="Label (e.g. 'Main USDT TRC20')" required />
          <Inp name="currency" label="Currency (USDT, BTC, ETH, ...)" required />
          <Inp name="network" label="Network (TRC20, ERC20, BEP20, mainnet, ...)" required />
          <Inp name="address" label="Wallet address" required />
          <Inp name="qrUrl" label="QR image URL (optional)" />
          <Inp name="minAmountCents" label="Min amount (USD cents)" type="number" defaultValue={100} />
          <Inp name="expiryMinutes" label="Payment window (minutes)" type="number" defaultValue={45} />
          <Inp name="networkFeeNote" label="Network fee note (shown to buyer)" />
          <label className="block md:col-span-2">
            <span className="text-sm font-medium">Confirmation instructions</span>
            <textarea name="confirmationInstructions" rows={3} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
          </label>
          <label className="flex items-center gap-2 text-sm md:col-span-2">
            <input name="isActive" type="checkbox" defaultChecked className="h-4 w-4" /> Active
          </label>
          <button className="btn-brand md:col-span-2" type="submit">Add wallet</button>
        </form>
      </section>

      <section>
        <h2 className="text-lg font-semibold">Wallets ({rows.length})</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-600">No wallets yet — buyers can&rsquo;t pay until you add one.</p>
        ) : (
          <ul className="mt-4 grid gap-3">
            {rows.map((w) => (
              <li key={w.id} className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <p className="font-semibold">
                    {w.label}
                    <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs">{w.currency} · {w.network}</span>
                    {!w.isActive && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-900">off</span>}
                  </p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-500">{w.address}</p>
                </div>
                <div className="flex gap-2">
                  <form action={toggleCryptoWallet}>
                    <input type="hidden" name="id" value={w.id} />
                    <input type="hidden" name="active" value={String(!w.isActive)} />
                    <button className="btn-outline" type="submit">{w.isActive ? "Disable" : "Enable"}</button>
                  </form>
                  <form action={deleteCryptoWallet}>
                    <input type="hidden" name="id" value={w.id} />
                    <button className="text-xs text-red-600 hover:underline" type="submit">Delete</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Inp({ name, label, ...rest }: { name: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input name={name} {...rest} className="mt-1 w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm" />
    </label>
  );
}
