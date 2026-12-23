import Stars from "@/components/common/Stars";

export default function RatingBreakdown({ restaurant: { avgRating, reviewCount, ratingCounts } }) {
  return (
    <div className="card flex flex-wrap items-center gap-6 p-5">
      <div className="text-center">
        <p className="text-4xl font-semibold">{reviewCount ? avgRating.toFixed(1) : "–"}</p>
        <Stars value={avgRating} />
        <p className="text-sm text-stone-500">{reviewCount} review{reviewCount === 1 ? "" : "s"}</p>
      </div>
      <ul className="min-w-52 flex-1 space-y-1">
        {[5, 4, 3, 2, 1].map((star) => (
          <li key={star} className="flex items-center gap-2 text-sm">
            <span className="w-8">{star}★</span>
            <span className="h-2 flex-1 overflow-hidden rounded bg-stone-100">
              <span className="block h-full bg-amber-400" style={{ width: `${reviewCount ? (ratingCounts[star - 1] / reviewCount) * 100 : 0}%` }} />
            </span>
            <span className="w-8 text-right text-stone-500">{ratingCounts[star - 1]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
