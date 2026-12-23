import Link from "next/link";
import PageTitle from "@/components/dashboard/PageTitle";
import ReviewCard from "@/components/review/ReviewCard";
import SmartForm from "@/components/forms/SmartForm";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import { requirePageUser } from "@/lib/auth";
import { listOwnerRestaurants } from "@/services/restaurant.service";
import { listReviews } from "@/services/review.service";
import { plain } from "@/utils";

export default async function Page({ searchParams }) {
  const user = await requirePageUser("owner");
  const { restaurant = "", page } = await searchParams;
  const restaurants = plain(await listOwnerRestaurants(user.id));
  // Scope to the owner's own list, whatever the query string says.
  const ids = restaurants.filter((r) => !restaurant || r._id === restaurant).map((r) => r._id);
  const result = await listReviews({ restaurant: { $in: ids } }, { page }, user);
  const reviews = plain(result.items).map((r) => ({ ...r, restaurant: restaurants.find((x) => x._id === r.restaurant) }));
  return (
    <>
      <PageTitle title="Customer reviews" />
      <div className="mb-4 flex flex-wrap gap-2">
        {[{ _id: "", name: "All" }, ...restaurants].map((r) => <Link key={r._id} href={`/owner/reviews?restaurant=${r._id}`} className={`chip ${r._id === restaurant ? "bg-brand text-white" : ""}`}>{r.name}</Link>)}
      </div>
      {!reviews.length && <EmptyState title="No reviews yet" />}
      <div className="space-y-6">
        {reviews.map((r) => (
          <div key={r._id} className="space-y-2">
            <ReviewCard review={r} viewer={user} showRestaurant />
            <details className="card p-3">
              <summary className="cursor-pointer text-sm font-medium">{r.reply ? "Edit your reply" : "Reply"}</summary>
              <SmartForm className="mt-3" url={`/api/reviews/${r._id}/reply`} method="PUT" submitLabel="Publish reply" success="Reply saved"
                initial={{ text: r.reply?.text }} fields={[{ name: "text", label: "Official reply", type: "textarea", required: true, minLength: 2, maxLength: 1500 }]} />
            </details>
          </div>
        ))}
      </div>
      <Pagination page={result.page} pages={result.pages} params={{ restaurant }} path="/owner/reviews" />
    </>
  );
}
