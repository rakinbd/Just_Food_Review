import Link from "next/link";
import { BadgeCheck, ShieldCheck, Store } from "lucide-react";
import Stars from "@/components/common/Stars";
import { formatDate } from "@/utils";
import ReviewActions from "./ReviewActions";
import ReviewComments from "./ReviewComments";

export default function ReviewCard({ review, viewer, foods = [], showRestaurant = false }) {
  const isAnon = Boolean(review.anonymous || review.isAnonymous);
  const own = Boolean(viewer && review.user?._id === viewer.id);

  return (
    <article className="card p-5 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          {isAnon ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#1c1917]">
              Anonymous
              <span className="inline-flex items-center gap-0.5 rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
                <ShieldCheck size={10} /> Hidden
              </span>
              {own && <span className="text-[11px] font-normal text-stone-400">(You)</span>}
            </span>
          ) : (
            <Link
              href={review.user?._id ? `/reviewers/${review.user._id}` : "#"}
              className="font-medium hover:text-brand"
            >
              {review.user?.name ?? "Former user"}
            </Link>
          )}
          <p className="text-xs text-stone-500">{formatDate(review.createdAt)}</p>
        </div>

        {review.verified && (
          <span className="chip inline-flex items-center gap-1 bg-green-100 text-green-800">
            <BadgeCheck size={14} /> Verified visit
          </span>
        )}
      </header>

      {showRestaurant && review.restaurant && (
        <Link
          href={`/restaurants/${review.restaurant.slug}`}
          className="mt-2 block text-sm text-brand"
        >
          {review.restaurant.name}
        </Link>
      )}

      <div className="mt-2 flex items-center gap-2">
        <Stars value={review.rating} />
        {review.title && <h3 className="font-semibold">{review.title}</h3>}
      </div>

      <p className="mt-2 text-sm whitespace-pre-line text-stone-700">{review.body}</p>

      {review.tags?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {review.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {review.images?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.images.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element
            <a key={src} href={src} target="_blank" rel="noreferrer">
              <img
                src={src}
                alt="Photo from reviewer"
                loading="lazy"
                className="h-20 w-20 rounded-lg object-cover"
              />
            </a>
          ))}
        </div>
      )}

      {(review.foodsOrdered?.length > 0 || review.foodRatings?.length > 0) && (
        <div className="mt-3 flex flex-wrap gap-1">
          {review.foodsOrdered.map((food) => {
            const rated = review.foodRatings?.find((f) => f.food?._id === food._id);
            return (
              <span key={food._id} className="chip">
                {food.name}
                {rated && ` · ${rated.rating}★`}
              </span>
            );
          })}
        </div>
      )}

      {review.reply && (
        <div className="mt-4 rounded-xl border-l-4 border-brand bg-brand-soft p-3">
          <p className="flex items-center gap-1 text-sm font-semibold">
            <Store size={14} /> Response from the owner{" "}
            <span className="font-normal text-stone-500">
              · {formatDate(review.reply.updatedAt)}
            </span>
          </p>
          <p className="mt-1 text-sm whitespace-pre-line">{review.reply.text}</p>
        </div>
      )}

      <ReviewActions review={review} viewer={viewer} own={own} foods={foods} />
      <ReviewComments reviewId={review._id} viewer={viewer} />
    </article>
  );
}
