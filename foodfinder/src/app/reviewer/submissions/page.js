import Link from "next/link";
import { Plus, Store } from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { Restaurant } from "@/models";
import { formatDate, plain } from "@/utils";

export default async function Page() {
  const user = await requirePageUser("reviewer");
  const docs = await Restaurant.find({ owner: user.id }).sort({ createdAt: -1 }).lean();
  const submissions = plain(docs);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1c1917]">My Restaurant Submissions</h1>
          <p className="mt-1 text-sm text-stone-600">
            Track the approval status and admin feedback for your submitted restaurants.
          </p>
        </div>
        <Link
          href="/reviewer/add-restaurant"
          className="inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-500"
        >
          <Plus size={16} /> Add Your Own Restaurant
        </Link>
      </div>

      {!submissions.length ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center">
          <Store size={36} className="mx-auto text-orange-400" />
          <p className="mt-3 text-sm font-semibold text-[#1c1917]">No submissions yet</p>
          <p className="mt-1 text-xs text-stone-500">Submit your restaurant with phone OTP verification to get listed.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((s) => (
            <article key={s._id} className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-32">
                {s.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.coverImage} alt={s.name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-orange-300"><Store size={26} /></div>
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl font-bold text-[#1c1917]">{s.name}</h2>
                  <span className={`rounded-full px-3 py-0.5 text-xs font-semibold capitalize ${
                    s.status === "approved" ? "bg-green-100 text-green-800" : s.status === "pending" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-700"
                  }`}>
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  {s.address}, {s.city} · Submitted {formatDate(s.createdAt)} ·{" "}
                  {s.placement === "near_university" ? "Near University" : "In City"}
                </p>
                {s.adminNote && (
                  <p className="mt-1 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
                    <strong>Admin Feedback:</strong> {s.adminNote}
                  </p>
                )}
              </div>
              {s.status === "approved" && (
                <Link href={`/restaurants/${s.slug}`} className="shrink-0 rounded-full border border-orange-300 px-4 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-50">
                  View Listing
                </Link>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
