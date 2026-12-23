import FoodCard from "./FoodCard";
import EmptyState from "@/components/common/EmptyState";
import { plain } from "@/utils";

export default function FoodGrid({ items }) {
  if (!items.length) return <EmptyState title="No rated dishes yet" message="Dishes appear here once customers rate them." />;
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{plain(items).map((f) => <FoodCard key={f._id} food={f} />)}</div>;
}
