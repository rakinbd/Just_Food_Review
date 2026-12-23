import RestaurantCard from "./RestaurantCard";
import EmptyState from "@/components/common/EmptyState";
import { plain } from "@/utils";

export default function RestaurantGrid({ items, empty = "No restaurants to show yet" }) {
  if (!items.length) return <EmptyState title={empty} />;
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {plain(items).map((r) => <RestaurantCard key={r._id} restaurant={r} />)}
    </div>
  );
}
