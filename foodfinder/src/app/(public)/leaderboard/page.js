import Link from "next/link";
import { Building2, Crown, GraduationCap, LayoutGrid, MapPin, Medal, Star, Store, Trophy } from "lucide-react";
import BackButton from "@/components/common/BackButton";
import { connectDB } from "@/lib/mongodb";
import { Restaurant } from "@/models";
import { plain } from "@/utils";

export const metadata = { title: "Leaderboard - Just Food Review" };

const TABS = [
  { key: "", label: "All", Icon: LayoutGrid },
  { key: "near_university", label: "Near University", Icon: GraduationCap },
  { key: "in_city", label: "In City", Icon: Building2 },
];

export default async function LeaderboardPage({ searchParams }) {
  const params = await searchParams;
  const activeTab =
    params.placement === "near_university" || params.placement === "in_city"
      ? params.placement
      : "";

  const filter = { status: "approved" };
  if (activeTab) filter.placement = activeTab;

  await connectDB();
  const docs = await Restaurant.find(filter)
    .sort({ avgRating: -1, reviewCount: -1, name: 1 })
    .lean();

  const items = plain(docs);
  const top3 = items.slice(0, 3);
  const rest = items.slice(3);

  const podiumStyles = [
    {
      badge: "bg-amber-400 text-[#1c1917]",
      border: "border-amber-400 ring-2 ring-amber-200/70",
      label: "#1",
      Icon: Crown,
    },
    {
      badge: "bg-stone-300 text-[#1c1917]",
      border: "border-stone-300",
      label: "#2",
      Icon: Medal,
    },
    {
      badge: "bg-orange-300 text-[#1c1917]",
      border: "border-orange-300",
      label: "#3",
      Icon: Medal,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[linear-gradient(135deg,#fff3e0_0%,#fff9f2_50%,#ffe8cc_100%)] pb-16">
      <div className="container-page pt-8">
        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <BackButton label="Back" fallback="/reviewer/profile" />

          <div className="inline-flex flex-wrap gap-2 rounded-full border border-orange-200 bg-white p-1.5 shadow-sm">
            {TABS.map(({ key, label, Icon }) => {
              const active = activeTab === key;
              const href = key ? `/leaderboard?placement=${key}` : "/leaderboard";
              return (
                <Link
                  key={label}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-stone-700 hover:bg-orange-50 hover:text-orange-600"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Heading */}
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3.5 py-1 text-xs font-bold text-orange-600">
            <Trophy size={14} /> Live Rankings
          </span>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[#1c1917] sm:text-4xl">
            Restaurant Leaderboard
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Highest-rated restaurants in Jessore — updated automatically from real reviews.
          </p>
        </div>

        {!items.length ? (
          <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center text-sm text-stone-500">
            No restaurants ranked in this category yet.
          </div>
        ) : (
          <>
            {/* Top 3 Podium Cards */}
            <div className="grid gap-5 md:grid-cols-3">
              {top3.map((r, idx) => {
                const st = podiumStyles[idx];
                const PodiumIcon = st.Icon;
                return (
                  <article
                    key={r._id}
                    className={`relative overflow-hidden rounded-3xl border-2 bg-white shadow-md transition hover:-translate-y-1 ${st.border} ${idx === 0 ? "md:-mt-2 md:mb-2" : ""}`}
                  >
                    <div className="relative h-44 w-full bg-orange-50">
                      {r.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={r.coverImage}
                          alt={r.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-orange-300">
                          <Store size={38} />
                        </div>
                      )}
                      <span
                        className={`absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold shadow ${st.badge}`}
                      >
                        <PodiumIcon size={14} /> {st.label}
                      </span>
                    </div>

                    <div className="space-y-2 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-serif text-xl font-bold text-[#1c1917]">{r.name}</h2>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
                          <Star size={13} className="fill-amber-400 text-amber-500" />
                          {r.avgRating ? Number(r.avgRating).toFixed(1) : "0.0"}
                        </span>
                      </div>

                      <p className="flex items-center gap-1 text-xs text-stone-600">
                        <MapPin size={13} className="shrink-0 text-orange-500" />
                        {r.area || r.address || r.city}
                      </p>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-stone-500">
                          {r.reviewCount || 0} review{r.reviewCount === 1 ? "" : "s"}
                        </span>
                        <Link
                          href={`/restaurants/${r.slug}`}
                          className="rounded-full bg-orange-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-orange-500"
                        >
                          View Details
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* #4 and below Ranking List */}
            {rest.length > 0 && (
              <div className="mt-8 space-y-3">
                {rest.map((r, i) => {
                  const rank = i + 4;
                  return (
                    <article
                      key={r._id}
                      className="flex flex-wrap items-center gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm transition hover:border-orange-300"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-50 text-sm font-bold text-orange-600">
                        #{rank}
                      </span>

                      <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-orange-50">
                        {r.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={r.coverImage}
                            alt={r.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-orange-300">
                            <Store size={20} />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-serif text-lg font-bold text-[#1c1917]">
                          {r.name}
                        </h3>
                        <p className="flex items-center gap-1 truncate text-xs text-stone-600">
                          <MapPin size={12} className="text-orange-500" />
                          {r.area || r.address || r.city}
                          <span className="ml-2 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-600">
                            {r.placement === "near_university" ? "Near University" : "In City"}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="inline-flex items-center gap-1 text-sm font-bold text-[#1c1917]">
                            <Star size={14} className="fill-amber-400 text-amber-500" />
                            {r.avgRating ? Number(r.avgRating).toFixed(1) : "0.0"}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {r.reviewCount || 0} review{r.reviewCount === 1 ? "" : "s"}
                          </p>
                        </div>

                        <Link
                          href={`/restaurants/${r.slug}`}
                          className="rounded-full border border-orange-300 px-4 py-1.5 text-xs font-semibold text-orange-600 transition hover:bg-orange-50"
                        >
                          View Details
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
