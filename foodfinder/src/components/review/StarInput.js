"use client";

import { Star } from "lucide-react";

export default function StarInput({ value, onChange, label, size = 26, optional = false }) {
  return (
    <span className="inline-flex" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" role="radio" aria-checked={value === i} aria-label={`${i} star${i > 1 ? "s" : ""}`}
          className="cursor-pointer p-0.5" onClick={() => onChange(optional && value === i ? 0 : i)}>
          <Star size={size} className={i <= value ? "fill-amber-400 text-amber-400" : "text-stone-300"} />
        </button>
      ))}
    </span>
  );
}
