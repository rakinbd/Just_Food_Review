import Link from "next/link";
import PageTitle from "@/components/dashboard/PageTitle";
import StatCards from "@/components/dashboard/StatCards";
import { BarPanel } from "@/components/dashboard/Charts";
import EmptyState from "@/components/common/EmptyState";
import Stars from "@/components/common/Stars";
import { requirePageUser } from "@/lib/auth";
import { ownerAnalytics } from "@/services/analytics.service";

export default async function Page() {
  const user = await requirePageUser("owner");
  const { totals, monthly, recent } = await ownerAnalytics(user.id);
  if (!totals.restaurants) return <EmptyState title="Add your first restaurant" message="It goes live after an admin approves it." href="/owner/restaurants/new" action="Add restaurant" />;
  return (
    <>
      <PageTitle title="Dashboard"><Link href="/owner/analytics" className="btn-secondary">Full analytics</Link></PageTitle>
      <StatCards stats={[["Restaurants", totals.restaurants], ["Reviews", totals.reviews], ["Average rating", totals.rating], ["Profile views", totals.views], ["Wishlist saves", totals.saves], ["Reviews this month", monthly.at(-1).reviews]]} />
      <div className="mt-6 grid gap-4">
        <BarPanel title="Monthly reviews" data={monthly} x="month" y="reviews" />
        <section className="card p-4">
          <h2 className="mb-2 text-base">Recent customer reviews</h2>
          {!recent.length && <p className="text-sm text-stone-500">No reviews yet</p>}
          <ul className="divide-y divide-stone-100">
            {recent.map((r) => (
              <li key={String(r._id)} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                <Stars value={r.rating} size={14} /> <span className="font-medium">{r.title}</span>
                <span className="text-stone-500">{r.user?.name} · {r.restaurant?.name}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
