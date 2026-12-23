import AdminRestaurantsClient from "@/components/dashboard/AdminRestaurantsClient";
import { requirePageUser } from "@/lib/auth";
import { Restaurant } from "@/models";
import { plain } from "@/utils";

export default async function Page() {
  await requirePageUser("admin");
  const docs = await Restaurant.find().sort({ createdAt: -1 }).lean();
  return <AdminRestaurantsClient initialRestaurants={plain(docs)} />;
}
