import Link from "next/link";
import { MapPin } from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import Stars from "@/components/common/Stars";
import { PRICE_RANGES } from "@/constants";
import { isOpenNow } from "@/utils/hours";

export default function RestaurantCard({ restaurant: r }) {
  const open = isOpenNow(r);
  return (
    <Link href={`/restaurants/${r.slug}`} className="card group overflow-hidden text-ink transition hover:-translate-y-0.5 hover:shadow-lg">
      <SmartImage src={r.coverImage} alt={r.name} className="h-44 w-full" />
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold group-hover:text-brand">{r.name}</h3>
          <span className="text-sm text-stone-500">{PRICE_RANGES[r.priceRange - 1].symbol}</span>
        </div>
        <p className="mt-1 flex items-center gap-2 text-sm">
          <Stars value={r.avgRating} size={14} />
          {r.reviewCount ? <span>{r.avgRating.toFixed(1)} ({r.reviewCount})</span> : <span className="text-stone-500">No reviews yet</span>}
        </p>
        <p className="mt-2 flex items-center gap-1 text-sm text-stone-500">
          <MapPin size={14} /> {r.area}, {r.city}
          {r.distance != null && <span> · {(r.distance / 1000).toFixed(1)} km</span>}
        </p>
        <div className="mt-3 flex flex-wrap gap-1">
          <span className={`chip font-semibold ${open ? "bg-green-100 text-green-800" : "bg-red-50 text-red-700"}`}>
            {open ? `Open Now${r.closingTime ? ` · Closes ${r.closingTime}` : ""}` : `Closed${r.openingTime ? ` · Opens ${r.openingTime}` : ""}`}
          </span>
          {r.categories?.slice(0, 3).map((c) => <span key={c._id} className="chip">{c.name}</span>)}
        </div>
      </div>
    </Link>
  );
}
