import Link from "next/link";
import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import PageTitle from "./PageTitle";
import { Restaurant } from "@/models";

const SIZE = 25;

export default async function RestaurantModeration({ title, filter, page, path }) {
  const [restaurants, total] = await Promise.all([
    Restaurant.find(filter).sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).populate("owner", "name email").lean(),
    Restaurant.countDocuments(filter),
  ]);
  const button = (r, action, label, extra) => (
    <ActionButton url={`/api/admin/restaurants/${r._id}`} body={{ action }} className={extra?.danger ? "btn-danger" : "btn-secondary"} prompt={extra?.prompt}>{label}</ActionButton>
  );
  return (
    <>
      <PageTitle title={title} />
      {!restaurants.length && <EmptyState title="Nothing here" />}
      <ul className="space-y-3">
        {restaurants.map((r) => (
          <li key={String(r._id)} className="card space-y-2 p-4">
            <p className="font-semibold"><Link href={`/restaurants/${r.slug}`}>{r.name}</Link> <span className="chip capitalize">{r.status}</span> {r.featured && <span className="chip bg-amber-100">Featured</span>}</p>
            <p className="text-sm text-stone-500">{r.address}, {r.city} · {r.phone} · Owner: {r.owner?.name} ({r.owner?.email})</p>
            <div className="flex flex-wrap gap-2">
              {r.status !== "approved" && button(r, "approve", "Approve")}
              {r.status === "pending" && button(r, "reject", "Reject", { danger: true, prompt: "Why is it rejected?" })}
              {r.status === "pending" && button(r, "request_changes", "Request changes", { prompt: "What needs to change?" })}
              {r.status === "approved" && button(r, "suspend", "Suspend", { danger: true, prompt: "Reason for suspension" })}
              {r.status === "approved" && button(r, r.featured ? "unfeature" : "feature", r.featured ? "Unfeature" : "Feature")}
            </div>
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={Math.ceil(total / SIZE)} path={path} />
    </>
  );
}
