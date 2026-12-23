import Link from "next/link";
import { Building2, GraduationCap, LayoutGrid } from "lucide-react";
import RestaurantGrid from "@/components/restaurant/RestaurantGrid";
import BackButton from "@/components/common/BackButton";
import Pagination from "@/components/common/Pagination";
import { connectDB } from "@/lib/mongodb";
import { searchRestaurants } from "@/services/restaurant.service";

export const metadata = { title: "Explore Restaurants" };
export const revalidate = 60;

const TABS = [
  { key: "", label: "All Restaurants", Icon: LayoutGrid },
  { key: "near_university", label: "Near University", Icon: GraduationCap },
  { key: "in_city", label: "In City", Icon: Building2 },
];

export default async function ExplorePage({ searchParams }) {
  const params = await searchParams;
  await connectDB();
  const activePlacement =
    params.placement === "near_university" || params.placement === "in_city"
      ? params.placement
      : "";
  const result = await searchRestaurants(params);

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#fff7ee] pb-16">
      <div className="container-page pt-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <BackButton label="Back" fallback="/" />

          {/* Category Tabs: All | Near University | In City */}
          <div className="inline-flex flex-wrap gap-2 rounded-full border border-orange-200 bg-white p-1.5 shadow-sm">
            {TABS.map(({ key, label, Icon }) => {
              const active = activePlacement === key;
              const href = key ? `/explore?placement=${key}` : "/explore";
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

        <p className="mb-4 text-sm text-stone-600">
          Showing <strong>{result.total}</strong>{" "}
          {activePlacement === "near_university"
            ? "Near University"
            : activePlacement === "in_city"
              ? "In City"
              : ""}{" "}
          restaurant{result.total === 1 ? "" : "s"}
        </p>

        <RestaurantGrid
          items={result.items}
          empty="No restaurants found in this category yet"
        />
        <Pagination page={result.page} pages={result.pages} params={params} path="/explore" />
      </div>
    </div>
  );
}
