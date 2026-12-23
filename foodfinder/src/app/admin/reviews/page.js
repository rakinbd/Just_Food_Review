import PageTitle from "@/components/dashboard/PageTitle";
import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import { requirePageUser } from "@/lib/auth";
import { Review } from "@/models";
import { formatDate } from "@/utils";

const SIZE = 25;

export default async function Page({ searchParams }) {
  await requirePageUser("admin");
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [reviews, total] = await Promise.all([
    Review.find().sort({ createdAt: -1 }).skip((page - 1) * SIZE).limit(SIZE).populate("user", "name").populate("restaurant", "name").lean(),
    Review.countDocuments(),
  ]);
  return (
    <>
      <PageTitle title="Manage reviews" />
      {!reviews.length && <EmptyState title="No reviews yet" />}
      <ul className="space-y-3">
        {reviews.map((r) => (
          <li key={String(r._id)} className="card space-y-2 p-4 text-sm">
            <p><b>{r.title}</b> · {r.rating}★ · {r.restaurant?.name} · {r.user?.name} · {formatDate(r.createdAt)} <span className="chip">{r.status}</span></p>
            <p className="text-stone-600">{r.body}</p>
            {r.status === "approved"
              ? <ActionButton url={`/api/admin/reviews/${r._id}`} body={{ action: "remove" }} prompt="Reason for removal" className="btn-danger">Remove review</ActionButton>
              : <ActionButton url={`/api/admin/reviews/${r._id}`} body={{ action: "restore" }}>Restore</ActionButton>}
          </li>
        ))}
      </ul>
      <Pagination page={page} pages={Math.ceil(total / SIZE)} path="/admin/reviews" />
    </>
  );
}
