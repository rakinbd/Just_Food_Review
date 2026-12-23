import RestaurantModeration from "@/components/dashboard/RestaurantModeration";
import { requirePageUser } from "@/lib/auth";

export default async function Page({ searchParams }) {
  await requirePageUser("admin");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  return <RestaurantModeration title="Pending approvals" filter={{ status: "pending" }} page={page} path="/admin/approvals" />;
}
