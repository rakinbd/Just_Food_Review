"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ label = "Back", fallback = "/" }) {
  const router = useRouter();

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallback);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-orange-300 bg-white px-4 py-2 text-sm font-semibold text-[#1c1917] shadow-sm transition hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600"
    >
      <ArrowLeft size={16} />
      {label}
    </button>
  );
}
