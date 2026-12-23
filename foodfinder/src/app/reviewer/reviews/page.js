import Link from "next/link";
import { BadgeCheck, BarChart3, Calendar, Star, ThumbsUp, Utensils } from "lucide-react";
import Stars from "@/components/common/Stars";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import { requirePageUser } from "@/lib/auth";
import { Review } from "@/models";
import { PAGE_SIZE } from "@/constants";
import { formatDate, plain } from "@/utils";

export default async function Page({ searchParams }) {
  const user = await requirePageUser("reviewer");
  const page = Math.max(1, Number((await searchParams).page) || 1);

  const [total, allStats, docs] = await Promise.all([
    Review.countDocuments({ user: user.id }),
    Review.find({ user: user.id }).select("rating helpfulCount").lean(),
    Review.find({ user: user.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate("restaurant", "name slug coverImage")
      .lean(),
  ]);

  const avgRating = allStats.length
    ? (allStats.reduce((sum, r) => sum + (r.rating || 0), 0) / allStats.length).toFixed(1)
    : "0.0";
  const helpfulVotes = allStats.reduce((sum, r) => sum + (r.helpfulCount || 0), 0);
  const reviews = plain(docs);

  return (
    <div className="space-y-6">
      {/* Header Row with Summary Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold text-[#1c1917]">
            <Star size={28} className="fill-orange-500 text-orange-500" />
            My Reviews
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Here are all the reviews you&apos;ve shared with our community.
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-orange-200 rounded-2xl border border-orange-200 bg-[#ffefe0] px-4 py-3 text-center">
          <div className="px-4">
            <BarChart3 size={16} className="mx-auto text-orange-500" />
            <p className="mt-0.5 text-[11px] font-medium text-stone-600">Total Reviews</p>
            <p className="text-xl font-bold text-[#1c1917]">{total}</p>
          </div>
          <div className="px-4">
            <Star size={16} className="mx-auto fill-orange-500 text-orange-500" />
            <p className="mt-0.5 text-[11px] font-medium text-stone-600">Average Rating</p>
            <p className="text-xl font-bold text-[#1c1917]">{avgRating}</p>
          </div>
          <div className="px-4">
            <ThumbsUp size={16} className="mx-auto fill-orange-500 text-orange-500" />
            <p className="mt-0.5 text-[11px] font-medium text-stone-600">Helpful Votes</p>
            <p className="text-xl font-bold text-[#1c1917]">{helpfulVotes}</p>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {!reviews.length && (
        <EmptyState
          title="You have not written a review yet"
          href="/explore"
          action="Find a restaurant"
        />
      )}

      {/* Horizontal Review Cards */}
      <div className="space-y-4">
        {reviews.map((r) => (
          <article
            key={r._id}
            className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
          >
            {/* Restaurant Thumbnail */}
            <div className="h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-40">
              {r.restaurant?.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={r.restaurant.coverImage}
                  alt={r.restaurant.name || "Restaurant"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-orange-300">
                  <Utensils size={32} />
                </div>
              )}
            </div>

            {/* Review Content */}
            <div className="min-w-0 flex-1 space-y-1.5">
              {r.status === "removed" && (
                <p className="text-xs font-medium text-red-700">
                  Removed by a moderator. It is not visible to others.
                </p>
              )}
              <Link
                href={r.restaurant?.slug ? `/restaurants/${r.restaurant.slug}` : "/explore"}
                className="block truncate font-serif text-xl font-bold text-[#1c1917] hover:text-orange-600"
              >
                {r.restaurant?.name || "Restaurant"}
              </Link>
              <div className="flex items-center gap-2">
                <Stars value={r.rating} />
                <span className="text-sm font-bold text-[#1c1917]">
                  {Number(r.rating).toFixed(1)}
                </span>
              </div>
              <p className="line-clamp-2 text-sm text-stone-600">{r.body}</p>
              <p className="flex items-center gap-1.5 text-xs text-stone-500">
                <Calendar size={13} /> {formatDate(r.createdAt)}
              </p>
            </div>

            {/* Right Meta Column */}
            <div className="flex shrink-0 flex-row items-center justify-between gap-3 border-t border-orange-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              {r.verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                  <BadgeCheck size={14} /> Verified Visit
                </span>
              )}
              <div className="flex items-center gap-3 text-xs font-medium text-stone-600">
                <span className="inline-flex items-center gap-1">
                  <ThumbsUp size={13} /> {r.helpfulCount || 0}
                </span>
              </div>
              <Link
                href={r.restaurant?.slug ? `/restaurants/${r.restaurant.slug}` : "/explore"}
                className="rounded-full border border-orange-300 px-4 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
              >
                View Review
              </Link>
            </div>
          </article>
        ))}
      </div>

      <Pagination page={page} pages={Math.ceil(total / PAGE_SIZE)} path="/reviewer/reviews" />
    </div>
  );
}
