import Link from "next/link";
import PageTitle from "@/components/dashboard/PageTitle";
import EmptyState from "@/components/common/EmptyState";
import { requirePageUser } from "@/lib/auth";
import { listOwnerRestaurants } from "@/services/restaurant.service";

export default async function Page() {
  const user = await requirePageUser("owner");
  const restaurants = await listOwnerRestaurants(user.id);
  return (
    <>
      <PageTitle title="Food menu" />
      {!restaurants.length && <EmptyState title="Add a restaurant first" href="/owner/restaurants/new" action="Add restaurant" />}
      <ul className="space-y-2">
        {restaurants.map((r) => <li key={String(r._id)}><Link className="card block p-4 hover:border-brand" href={`/owner/restaurants/${r._id}/menu`}>Manage menu for <b>{r.name}</b></Link></li>)}
      </ul>
    </>
  );
}
