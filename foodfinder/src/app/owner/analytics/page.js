import Link from "next/link";
import PageTitle from "@/components/dashboard/PageTitle";
import StatCards from "@/components/dashboard/StatCards";
import { BarPanel, TrendPanel } from "@/components/dashboard/Charts";
import { requirePageUser } from "@/lib/auth";
import { ownerAnalytics } from "@/services/analytics.service";

export default async function Page({ searchParams }) {
  const user = await requirePageUser("owner");
  const { restaurant = "" } = await searchParams;
  const { restaurants, totals, distribution, monthly, foods } = await ownerAnalytics(user.id, restaurant);
  return (
    <>
      <PageTitle title="Analytics" />
      <div className="mb-4 flex flex-wrap gap-2">
        {[{ _id: "", name: "All restaurants" }, ...restaurants].map((r) => (
          <Link key={String(r._id)} href={`/owner/analytics?restaurant=${r._id}`} className={`chip ${String(r._id) === restaurant ? "bg-brand text-white" : ""}`}>{r.name}</Link>
        ))}
      </div>
      <StatCards stats={[["Reviews", totals.reviews], ["Average rating", totals.rating], ["Profile views", totals.views], ["Wishlist saves", totals.saves]]} />
      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <BarPanel title="Rating distribution" data={distribution} x="star" y="count" />
        <BarPanel title="Monthly reviews" data={monthly} x="month" y="reviews" />
        <TrendPanel title="Average rating trend" data={monthly} x="month" y="rating" />
        <BarPanel title="Food-wise ratings" data={foods} x="name" y="rating" domain={[0, 5]} />
      </div>
    </>
  );
}
