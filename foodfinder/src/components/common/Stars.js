import { Star } from "lucide-react";

export default function Stars({ value = 0, size = 16 }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-stone-300"} />
      ))}
    </span>
  );
}
