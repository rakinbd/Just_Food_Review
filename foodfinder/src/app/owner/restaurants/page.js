import Link from "next/link";
import PageTitle from "@/components/dashboard/PageTitle";
import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import QrPanel from "@/components/dashboard/QrPanel";
import { requirePageUser } from "@/lib/auth";
import { listOwnerRestaurants } from "@/services/restaurant.service";

export default async function Page() {
  const user = await requirePageUser("owner");
  const restaurants = await listOwnerRestaurants(user.id);
  return (
    <>
      <PageTitle title="My restaurants"><Link href="/owner/restaurants/new" className="btn-primary">Add restaurant</Link></PageTitle>
      {!restaurants.length && <EmptyState title="No listings yet" />}
      <ul className="space-y-3">
        {restaurants.map((r) => {
          const id = String(r._id);
          return (
            <li key={id} className="card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{r.name} <span className="chip capitalize">{r.status}</span></p>
                  <p className="text-sm text-stone-500">{r.area}, {r.city} · {r.reviewCount} reviews</p>
                  {r.adminNote && <p className="mt-1 text-sm text-red-700">Admin note: {r.adminNote}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link className="btn-secondary" href={`/restaurants/${r.slug}`}>View</Link>
                  <Link className="btn-secondary" href={`/owner/restaurants/${id}/edit`}>Edit</Link>
                  <Link className="btn-secondary" href={`/owner/restaurants/${id}/menu`}>Menu</Link>
                  <ActionButton url={`/api/restaurants/${id}`} method="DELETE" confirm={`Delete ${r.name}?`} success="Listing deleted" className="btn-danger">Delete</ActionButton>
                </div>
              </div>
              {r.status === "approved" && <QrPanel restaurantId={id} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}
