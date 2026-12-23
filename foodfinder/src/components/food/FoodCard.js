import Link from "next/link";
import SmartImage from "@/components/common/SmartImage";
import Stars from "@/components/common/Stars";
import { formatPrice } from "@/utils";

export default function FoodCard({ food }) {
  return (
    <Link href={`/restaurants/${food.restaurant.slug}#menu`} className="card overflow-hidden text-ink transition hover:shadow-lg">
      <SmartImage src={food.image} alt={food.name} className="h-36 w-full" />
      <div className="p-4">
        <h3 className="font-semibold">{food.name}</h3>
        <p className="text-sm text-stone-500">{food.restaurant.name}</p>
        <p className="mt-2 flex items-center gap-2 text-sm"><Stars value={food.avgRating} size={14} /> {food.avgRating.toFixed(1)} ({food.reviewCount})</p>
        <p className="mt-1 font-medium">{formatPrice(food.price)}</p>
      </div>
    </Link>
  );
}
