"use client";

import { useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { getPresignedUpload } from "@/lib/actions/upload";

type Props = {
  kind: "product_image" | "payment_proof" | "dispute_evidence" | "kyc_doc" | "delivery_file";
  name: string; // form field name that will receive the resulting public URL (or key)
  label?: string;
  accept?: string;
  multiple?: boolean;
};

export function FileUploader({ kind, name, label = "Upload", accept = "image/*", multiple = false }: Props) {
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<{ url: string; key: string; filename: string }[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.set("kind", kind);
        fd.set("filename", file.name);
        fd.set("contentType", file.type || "application/octet-stream");
        fd.set("contentLength", String(file.size));
        const res = await getPresignedUpload(fd);
        if (!res.ok) throw new Error(res.error);

        const put = await fetch(res.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });
        if (!put.ok) throw new Error(`Upload failed: HTTP ${put.status}`);
        setItems((prev) => [...prev, { url: res.publicUrl ?? res.key, key: res.key, filename: file.name }]);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block">
        <span className="text-sm font-medium text-zinc-800">{label}</span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={onPick}
          disabled={busy}
          className="mt-1 block w-full rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-4 py-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
        />
      </label>
      {busy && (
        <p className="flex items-center gap-2 text-xs text-zinc-600">
          <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <ul className="space-y-1">
        {items.map((it, i) => (
          <li key={it.key} className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2 text-xs">
            <span className="truncate">{it.filename}</span>
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((_, j) => j !== i))}
              className="text-zinc-500 hover:text-red-600"
              aria-label="Remove"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <input type="hidden" name={name} value={it.url} />
          </li>
        ))}
      </ul>
      {items.length === 0 && (
        <div className="hidden">
          {/* Empty hidden so the form field still exists */}
          <input type="hidden" name={name} value="" />
        </div>
      )}
    </div>
  );
}
