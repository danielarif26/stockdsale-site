"use client";

import { useState, useTransition } from "react";
import { submitWaitlist } from "@/lib/actions/forms";

/** DropAlerts — footer email capture for drop alerts, cinema-styled. */
export function DropAlerts() {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    fd.set("source", "drop-alerts");
    startTransition(async () => {
      const r = await submitWaitlist(fd);
      if (r.ok) setDone(true);
      else setError(r.error);
    });
  }

  if (done) {
    return (
      <p className="rounded-xl border border-acid/30 bg-acid/10 px-4 py-3 text-sm text-acid" role="status">
        ✓ You&rsquo;re on the list — first to know when new drops land.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row" noValidate>
      <label htmlFor="drop-alert-email" className="sr-only">
        Email address for drop alerts
      </label>
      <input
        id="drop-alert-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@email.com"
        className="cinema-input sm:flex-1"
      />
      <button type="submit" className="btn-acid shrink-0" disabled={pending}>
        {pending ? "Adding…" : "Get drop alerts"}
      </button>
      {error && <p className="text-sm text-red-400 sm:w-full">{error}</p>}
    </form>
  );
}
