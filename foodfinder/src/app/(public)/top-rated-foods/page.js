import FoodGrid from "@/components/food/FoodGrid";
import { connectDB } from "@/lib/mongodb";
import { topRatedFoods } from "@/services/food.service";

export const metadata = { title: "Top rated foods" };

export default async function Page() {
  await connectDB();
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-3xl">Top rated foods</h1>
      <FoodGrid items={await topRatedFoods(24)} />
    </div>
  );
}
