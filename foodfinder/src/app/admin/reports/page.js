import PageTitle from "@/components/dashboard/PageTitle";
import ActionButton from "@/components/common/ActionButton";
import EmptyState from "@/components/common/EmptyState";
import { requirePageUser } from "@/lib/auth";
import { Report } from "@/models";
import { formatDate } from "@/utils";

export default async function Page() {
  await requirePageUser("admin");
  const reports = await Report.find().sort({ status: -1, createdAt: -1 }).limit(100)
    .populate("reporter", "name").populate({ path: "review", populate: { path: "user", select: "name suspended" } }).lean();
  return (
    <>
      <PageTitle title="Reports" />
      {!reports.length && <EmptyState title="No reports" />}
      <ul className="space-y-3">
        {reports.map((r) => (
          <li key={String(r._id)} className="card space-y-2 p-4 text-sm">
            <p><b>{r.reason}</b> · by {r.reporter?.name} · {formatDate(r.createdAt)} <span className="chip">{r.status}</span></p>
            {r.description && <p>{r.description}</p>}
            {r.review && (
              <blockquote className="rounded-lg bg-stone-50 p-3">
                <b>{r.review.title}</b> ({r.review.rating}★, {r.review.user?.name})<br />{r.review.body}
                <span className="mt-2 flex gap-2">{r.review.images.map((src) => <a key={src} href={src} className="text-brand">Photo</a>)}</span>
              </blockquote>
            )}
            {["open", "investigating"].includes(r.status) && (
              <div className="flex flex-wrap gap-2">
                {r.status === "open" && <ActionButton url={`/api/admin/reports/${r._id}`} body={{ action: "investigate" }}>Investigate</ActionButton>}
                <ActionButton url={`/api/admin/reports/${r._id}`} body={{ action: "dismiss" }}>Dismiss</ActionButton>
                <ActionButton url={`/api/admin/reports/${r._id}`} body={{ action: "uphold" }} confirm="Remove the reported review?" className="btn-danger">Remove review</ActionButton>
                {r.review?.user && !r.review.user.suspended && <ActionButton url={`/api/admin/users/${r.review.user._id}`} body={{ action: "suspend" }} confirm="Suspend the review author?" className="btn-danger">Suspend author</ActionButton>}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
