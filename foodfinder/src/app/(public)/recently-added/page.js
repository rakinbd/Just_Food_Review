import RestaurantGrid from "@/components/restaurant/RestaurantGrid";
import { connectDB } from "@/lib/mongodb";
import { recentRestaurants } from "@/services/restaurant.service";

export const metadata = { title: "Recently added" };

export default async function Page() {
  await connectDB();
  return (
    <div className="container-page py-8">
      <h1 className="text-3xl">Recently added</h1>
      <p className="mb-6 text-stone-500">The newest approved listings.</p>
      <RestaurantGrid items={await recentRestaurants(12)} />
    </div>
  );
}
