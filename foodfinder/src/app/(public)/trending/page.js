import RestaurantGrid from "@/components/restaurant/RestaurantGrid";
import { connectDB } from "@/lib/mongodb";
import { trendingRestaurants } from "@/services/restaurant.service";

export const metadata = { title: "Trending restaurants" };

export default async function Page() {
  await connectDB();
  return (
    <div className="container-page py-8">
      <h1 className="text-3xl">Trending restaurants</h1>
      <p className="mb-6 text-stone-500">Ranked by the last 30 days of reviews, reactions, saves and views.</p>
      <RestaurantGrid items={await trendingRestaurants(12)} />
    </div>
  );
}
