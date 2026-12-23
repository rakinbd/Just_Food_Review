"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/utils/client";

/** Uploads immediately and reports the stored URL(s) to the parent form. */
export default function ImageInput({ label, value, onChange, multiple = false, max = 5 }) {
  const [busy, setBusy] = useState(false);
  const urls = multiple ? value || [] : value ? [value] : [];

  async function handleFiles(event) {
    const files = [...event.target.files].slice(0, multiple ? max - urls.length : 1);
    event.target.value = "";
    setBusy(true);
    const added = [];
    try {
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        added.push((await apiRequest("/api/uploads", "POST", form)).url);
      }
    } catch (error) {
      toast.error(error.message);
    }
    if (added.length) onChange(multiple ? [...urls, ...added] : added[0]);
    setBusy(false);
  }

  return (
    <div>
      <span className="label">{label}</span>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        {urls.map((url) => (
          <span key={url} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="" className="h-20 w-20 rounded-lg object-cover" />
            <button type="button" aria-label="Remove image" className="absolute -top-2 -right-2 rounded-full bg-ink p-1 text-white"
              onClick={() => onChange(multiple ? urls.filter((u) => u !== url) : "")}><X size={12} /></button>
          </span>
        ))}
        {(!multiple || urls.length < max) && (
          <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={busy} onChange={handleFiles}
            aria-label={label} className="text-sm file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-white file:px-3 file:py-1.5" />
        )}
        {busy && <span className="text-sm text-stone-500">Uploading…</span>}
      </div>
    </div>
  );
}
