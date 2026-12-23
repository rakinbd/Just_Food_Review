import { notFound } from "next/navigation";
import PageTitle from "@/components/dashboard/PageTitle";
import RestaurantForm from "@/components/restaurant/RestaurantForm";
import { requirePageUser } from "@/lib/auth";
import { getOwnedRestaurant } from "@/services/restaurant.service";
import { plain } from "@/utils";

export default async function Page({ params }) {
  const user = await requirePageUser("owner");
  const restaurant = await getOwnedRestaurant((await params).id, user.id).catch(() => notFound());
  return (
    <>
      <PageTitle title={`Edit ${restaurant.name}`} />
      <p className="mb-3 text-sm text-stone-500">Changing the name, address or map location sends the listing back for approval.</p>
      <RestaurantForm restaurant={plain(restaurant)} />
    </>
  );
}
