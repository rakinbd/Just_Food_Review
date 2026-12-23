import {
  Activity,
  Building2,
  Crown,
  GraduationCap,
  Star,
  Store,
  Users,
} from "lucide-react";
import { BarPanel } from "@/components/dashboard/Charts";
import { requirePageUser } from "@/lib/auth";
import { platformStats } from "@/services/analytics.service";
import { ModerationLog } from "@/models";
import { formatDate } from "@/utils";

export default async function Page() {
  await requirePageUser("admin");
  const [{ totals, monthly, placementChart }, history] = await Promise.all([
    platformStats(),
    ModerationLog.find().sort({ createdAt: -1 }).limit(12).populate("admin", "name").lean(),
  ]);

  const cards = [
    { label: "Total Registered Users", value: totals.users, Icon: Users },
    { label: "Total Restaurants", value: totals.restaurants, Icon: Store },
    { label: "Total Restaurant Owners", value: totals.owners, Icon: Crown },
    { label: "Total Reviews", value: totals.reviews, Icon: Star },
    { label: "Total User Activities", value: totals.activities, Icon: Activity },
    { label: "Near University", value: totals.nearUni, Icon: GraduationCap },
    { label: "In City", value: totals.inCity, Icon: Building2 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1c1917]">Admin Dashboard</h1>
        <p className="mt-1 text-sm text-stone-600">
          Platform statistics, restaurant categories, and recent moderation activity.
        </p>
      </div>

      {/* 7 Statistic Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <Icon size={22} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-stone-600">{label}</p>
              <p className="text-2xl font-bold text-[#1c1917]">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <BarPanel title="Reviews per Month" data={monthly} x="month" y="reviews" />
        <BarPanel title="Restaurants by Category" data={placementChart} x="category" y="count" />
      </div>

      {/* Recent Moderation Log */}
      <section className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-[#1c1917]">Recent Activity Log</h2>
        {!history.length ? (
          <p className="mt-3 text-sm text-stone-500">No moderation actions yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100 text-sm">
            {history.map((h) => (
              <li key={String(h._id)} className="flex flex-wrap justify-between gap-2 py-2.5">
                <span>
                  <strong className="text-[#1c1917]">{h.admin?.name || "Admin"}</strong>{" "}
                  <span className="text-stone-600">
                    {h.action} {h.targetType}
                  </span>
                  {h.note && <span className="text-stone-500"> — {h.note}</span>}
                </span>
                <span className="text-xs text-stone-400">{formatDate(h.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
