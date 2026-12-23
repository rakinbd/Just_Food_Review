import AddRestaurantWizard from "@/components/dashboard/AddRestaurantWizard";
import { requirePageUser } from "@/lib/auth";
import { listCategories } from "@/services/category.service";
import { plain } from "@/utils";

export default async function Page() {
  const [user, categories] = await Promise.all([requirePageUser("reviewer"), listCategories()]);
  return <AddRestaurantWizard user={user} categories={plain(categories)} />;
}
