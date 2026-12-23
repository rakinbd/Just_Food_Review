import Link from "next/link";
import { ArrowRight, Heart, MapPin, Search, Store, Trash2, Utensils } from "lucide-react";
import Stars from "@/components/common/Stars";
import ActionButton from "@/components/common/ActionButton";
import { requirePageUser } from "@/lib/auth";
import { listWishlist } from "@/services/wishlist.service";
import { plain } from "@/utils";

export default async function Page() {
  const user = await requirePageUser("reviewer");
  const items = plain(await listWishlist(user.id));

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-3xl font-bold text-[#1c1917]">
            <Heart size={28} className="fill-orange-500 text-orange-500" />
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            {items.length
              ? "Your favorite restaurants, saved for later."
              : "Your favorite restaurants, all in one place."}
          </p>
        </div>
      </div>

      {/* Empty State */}
      {!items.length ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-orange-200 bg-white/95 px-6 py-16 text-center shadow-sm">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-orange-50 text-orange-500">
            <Store size={42} />
            <span className="absolute -top-3 flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-white shadow-md">
              <Heart size={18} fill="currentColor" />
            </span>
          </div>
          <h2 className="mt-5 text-xl font-bold text-[#1c1917]">Nothing saved yet!</h2>
          <p className="mt-1.5 max-w-sm text-sm text-stone-600">
            Start exploring delicious restaurants and add them to your wishlist.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-500"
          >
            <Search size={15} /> Explore Restaurants <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        /* Filled 2-Column Grid */
        <div className="grid gap-5 md:grid-cols-2">
          {items.map((r) => (
            <article
              key={r._id}
              className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-sm transition hover:border-orange-300 sm:flex-row"
            >
              <Link
                href={r.slug ? `/restaurants/${r.slug}` : "/explore"}
                className="h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-36"
              >
                {r.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.coverImage}
                    alt={r.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-orange-300">
                    <Utensils size={30} />
                  </div>
                )}
              </Link>

              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      href={r.slug ? `/restaurants/${r.slug}` : "/explore"}
                      className="truncate font-serif text-lg font-bold text-[#1c1917] hover:text-orange-600"
                    >
                      {r.name}
                    </Link>
                    <Heart size={18} className="shrink-0 fill-red-500 text-red-500" />
                  </div>

                  <div className="mt-1 flex items-center gap-1.5">
                    <Stars value={r.avgRating || 0} />
                    <span className="text-xs font-bold text-[#1c1917]">
                      {r.avgRating ? Number(r.avgRating).toFixed(1) : "New"}
                    </span>
                  </div>

                  <p className="mt-1 flex items-center gap-1 truncate text-xs text-stone-600">
                    <MapPin size={12} className="shrink-0 text-stone-500" />
                    {r.area || r.city || r.address || "Jessore"}
                  </p>

                  {r.description && (
                    <p className="mt-1.5 line-clamp-1 text-xs text-stone-500">
                      {r.description}
                    </p>
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {(r.categories || []).slice(0, 2).map((cat) => (
                      <span
                        key={cat._id || cat}
                        className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10px] font-medium text-stone-600"
                      >
                        {cat.name || ""}
                      </span>
                    ))}
                  </div>

                  <ActionButton
                    url="/api/wishlist"
                    method="POST"
                    body={{ restaurant: r._id }}
                    success="Removed from wishlist"
                    className="inline-flex items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 size={12} /> Remove
                  </ActionButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
