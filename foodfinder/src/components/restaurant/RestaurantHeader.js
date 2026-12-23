import Link from "next/link";
import SmartImage from "@/components/common/SmartImage";
import Stars from "@/components/common/Stars";
import { isSaved } from "@/services/wishlist.service";
import WishlistButton from "./WishlistButton";

export default async function RestaurantHeader({ restaurant: r, viewer }) {
  const reviewer = viewer?.role === "reviewer";
  const saved = reviewer ? Boolean(await isSaved(viewer.id, r._id)) : false;
  return (
    <header>
      <SmartImage src={r.coverImage} alt={r.name} eager sizes="100vw" className="h-56 w-full rounded-2xl sm:h-80" />
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <SmartImage src={r.logo} alt={`${r.name} logo`} sizes="80px" className="h-16 w-16 rounded-xl border border-stone-200" />
        <div className="flex-1">
          <h1 className="text-3xl">{r.name}</h1>
          <p className="flex items-center gap-2 text-sm"><Stars value={r.avgRating} /> {r.reviewCount ? `${r.avgRating.toFixed(1)} · ${r.reviewCount} review${r.reviewCount === 1 ? "" : "s"}` : "No reviews yet"}</p>
        </div>
        <div className="flex gap-2">
          {!viewer && <><Link href="/login" className="btn-primary">Write a review</Link><Link href="/login" className="btn-secondary">Save to wishlist</Link></>}
          {reviewer && <><a href="#review-form" className="btn-primary">Write a review</a><WishlistButton restaurantId={r._id} saved={saved} /></>}
        </div>
      </div>
    </header>
  );
}
