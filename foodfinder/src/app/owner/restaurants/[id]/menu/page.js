import { notFound } from "next/navigation";
import PageTitle from "@/components/dashboard/PageTitle";
import FoodManager from "@/components/food/FoodManager";
import { requirePageUser } from "@/lib/auth";
import { getOwnedRestaurant } from "@/services/restaurant.service";
import { listMenu } from "@/services/food.service";
import { categoryOptions } from "@/services/category.service";
import { plain } from "@/utils";

export default async function Page({ params }) {
  const user = await requirePageUser("owner");
  const restaurant = await getOwnedRestaurant((await params).id, user.id).catch(() => notFound());
  const [foods, categories] = await Promise.all([listMenu(restaurant._id), categoryOptions()]);
  return (
    <>
      <PageTitle title={`Menu · ${restaurant.name}`} />
      <FoodManager restaurantId={String(restaurant._id)} foods={plain(foods)} categories={categories} />
    </>
  );
}
