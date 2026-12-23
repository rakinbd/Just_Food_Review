import SmartImage from "@/components/common/SmartImage";
import EmptyState from "@/components/common/EmptyState";
import { listMenu } from "@/services/food.service";
import { formatPrice } from "@/utils";

export default async function MenuSection({ restaurantId }) {
  const foods = await listMenu(restaurantId);
  return (
    <section id="menu" className="scroll-mt-20">
      <h2 className="mb-3 text-2xl">Menu</h2>
      {!foods.length && <EmptyState title="The menu has not been added yet" />}
      <ul className="grid gap-3 sm:grid-cols-2">
        {foods.map((f) => (
          <li key={String(f._id)} className="card flex gap-3 p-3">
            <SmartImage src={f.image} alt={f.name} sizes="80px" className="h-20 w-20 shrink-0 rounded-lg" />
            <div className="min-w-0 text-sm">
              <p className="font-semibold">{f.name} {!f.available && <span className="chip">Unavailable</span>}</p>
              <p className="text-stone-500">{f.description}</p>
              <p className="mt-1"><span className="font-medium">{formatPrice(f.price)}</span>{f.reviewCount > 0 && ` · ★ ${f.avgRating.toFixed(1)} (${f.reviewCount})`}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
