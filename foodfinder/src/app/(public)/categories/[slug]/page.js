import { notFound } from "next/navigation";
import RestaurantGrid from "@/components/restaurant/RestaurantGrid";
import Pagination from "@/components/common/Pagination";
import BackButton from "@/components/common/BackButton";
import Section from "@/components/common/Section";
import FoodGrid from "@/components/food/FoodGrid";
import { connectDB } from "@/lib/mongodb";
import { listCategories } from "@/services/category.service";
import { searchRestaurants } from "@/services/restaurant.service";
import { topRatedFoods } from "@/services/food.service";

export default async function Page({ params, searchParams }) {
  const [{ slug }, { page }] = await Promise.all([params, searchParams]);
  await connectDB();
  const category = (await listCategories()).find((c) => c.slug === slug);
  if (!category) notFound();
  const [result, foods] = await Promise.all([searchRestaurants({ category: slug, page }), topRatedFoods(4, slug)]);
  return (
    <>
      <div className="container-page py-8">
        <div className="mb-4">
          <BackButton label="Back" fallback="/explore" />
        </div>
        <h1 className="mb-6 text-3xl">{category.name}</h1>
        <RestaurantGrid items={result.items} empty={`No ${category.name} restaurants yet`} />
        <Pagination page={result.page} pages={result.pages} path={`/categories/${slug}`} />
      </div>
      {foods.length > 0 && <Section title="Top rated dishes"><FoodGrid items={foods} /></Section>}
    </>
  );
}
