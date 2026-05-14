"use client";

import { useState, useTransition } from "react";
import { Loader2, Check } from "lucide-react";
import type { FormResult } from "@/lib/actions/forms";

type Action = (formData: FormData) => Promise<FormResult>;

type Props = {
  action: Action;
  source: string;
  buttonLabel?: string;
  placeholder?: string;
  showName?: boolean;
  showMessage?: boolean;
};

export function EmailForm({
  action,
  source,
  buttonLabel = "Notify me",
  placeholder = "you@email.com",
  showName = false,
  showMessage = false,
}: Props) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("source", source);
    startTransition(async () => {
      const r = await action(fd);
      if (r.ok) {
        setDone(true);
        setSuccessMsg(r.message ?? "Thanks — we'll be in touch soon.");
        (e.target as HTMLFormElement).reset();
      } else {
        setError(r.error);
      }
    });
  }

  if (done) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
        <Check className="h-4 w-4 text-brand" />
        {successMsg}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3" noValidate>
      {showName && (
        <input
          name="name"
          type="text"
          required
          placeholder="Your name"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
        />
      )}
      <input
        name="email"
        type="email"
        required
        placeholder={placeholder}
        autoComplete="email"
        className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
      />
      {showMessage && (
        <textarea
          name="message"
          rows={4}
          required
          minLength={5}
          placeholder="How can we help?"
          className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30"
        />
      )}
      <button type="submit" className="btn-brand w-full" disabled={pending}>
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {buttonLabel}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <p className="text-xs text-zinc-500">No spam. Unsubscribe anytime.</p>
    </form>
  );
}
