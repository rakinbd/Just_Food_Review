import PageTitle from "@/components/dashboard/PageTitle";
import RestaurantForm from "@/components/restaurant/RestaurantForm";
import { requirePageUser } from "@/lib/auth";

export default async function Page() {
  await requirePageUser("owner");
  return (
    <>
      <PageTitle title="Add restaurant" />
      <RestaurantForm />
    </>
  );
}
