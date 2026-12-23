import Link from "next/link";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import { listReviews } from "@/services/review.service";
import { listMenu } from "@/services/food.service";
import { Review, VisitVerification } from "@/models";
import { plain } from "@/utils";
import RatingBreakdown from "./RatingBreakdown";
import ReviewCard from "./ReviewCard";
import ReviewForm from "./ReviewForm";

async function reviewEligibility(restaurantId, viewer) {
  if (viewer?.role !== "reviewer") return { canWrite: false };
  const [latest, visit] = await Promise.all([
    Review.findOne({ user: viewer.id, restaurant: restaurantId }).sort({ visitNumber: -1 }).lean(),
    VisitVerification.findOne({ user: viewer.id, restaurant: restaurantId, review: null }).sort({ createdAt: -1 }).lean(),
  ]);
  return { canWrite: !latest || Boolean(visit && visit.createdAt > latest.createdAt), verified: Boolean(visit) };
}

export default async function ReviewSection({ restaurant, viewer, query }) {
  const { sort = "newest", verified = "", page } = query;
  const [result, foods, eligibility] = await Promise.all([
    listReviews({ restaurant: restaurant._id }, { sort, verified, page }, viewer),
    listMenu(restaurant._id),
    reviewEligibility(restaurant._id, viewer),
  ]);
  const menu = plain(foods);
  const base = `/restaurants/${restaurant.slug}`;
  const link = (label, params, active) => (
    <Link key={label} scroll={false} href={`${base}?${new URLSearchParams({ sort, verified, ...params })}`}
      className={`chip ${active ? "bg-brand text-white" : ""}`}>{label}</Link>
  );
  return (
    <section id="reviews" className="scroll-mt-20 space-y-4">
      <h2 className="text-2xl">Customer reviews</h2>
      <RatingBreakdown restaurant={restaurant} />
      <div id="review-form" className="scroll-mt-20">
        {eligibility.canWrite && restaurant.status === "approved" && (
          <>
            {eligibility.verified && <p className="mb-2 text-sm text-green-700">You have a verified visit, so this review will carry the badge.</p>}
            <ReviewForm key={result.total} restaurantId={restaurant._id} foods={menu} />
          </>
        )}
        {viewer?.role === "reviewer" && !eligibility.canWrite && <p className="text-sm text-stone-500">You have reviewed this place. Edit your review, or check in on a new visit to add another.</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {[["Newest", "newest"], ["Highest", "highest"], ["Lowest", "lowest"], ["Most helpful", "helpful"]].map(([label, value]) => link(label, { sort: value }, sort === value))}
        <span className="mx-2 text-stone-300">|</span>
        {[["All", ""], ["Verified visits", "yes"], ["Not verified", "no"]].map(([label, value]) => link(label, { verified: value }, verified === value))}
      </div>
      {!result.items.length && <EmptyState title="No reviews here yet" />}
      {plain(result.items).map((r) => <ReviewCard key={`${r._id}-${r.updatedAt}`} review={r} viewer={viewer} foods={menu} />)}
      <Pagination page={result.page} pages={result.pages} params={{ sort, verified }} path={base} />
    </section>
  );
}
