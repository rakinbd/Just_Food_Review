"use client";

import { Heart } from "lucide-react";
import { useAction } from "@/hooks/useAction";

export default function WishlistButton({ restaurantId, saved }) {
  const { run, pending } = useAction();
  return (
    <button type="button" className="btn-secondary" disabled={pending} aria-pressed={saved}
      onClick={() => run("/api/wishlist", { body: { restaurant: restaurantId }, success: saved ? "Removed from wishlist" : "Saved to wishlist" })}>
      <Heart size={16} className={saved ? "fill-brand text-brand" : ""} /> {saved ? "Saved" : "Save to wishlist"}
    </button>
  );
}
