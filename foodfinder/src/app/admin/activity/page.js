import Link from "next/link";
import { MessageSquare, Star, Store, User } from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { User as UserModel, Review, ReviewComment, Restaurant } from "@/models";
import { formatDate } from "@/utils";

export default async function Page({ searchParams }) {
  await requirePageUser("admin");
  const selectedId = (await searchParams).user || "";
  const users = await UserModel.find().select("name username email role createdAt").sort({ createdAt: -1 }).lean();

  let selectedUser = null;
  let reviews = [];
  let comments = [];
  let submissions = [];

  if (selectedId) {
    selectedUser = users.find((u) => String(u._id) === selectedId) || null;
    if (selectedUser) {
      [reviews, comments, submissions] = await Promise.all([
        Review.find({ user: selectedUser._id }).populate("restaurant", "name slug").sort({ createdAt: -1 }).lean(),
        ReviewComment.find({ user: selectedUser._id }).populate({ path: "review", populate: { path: "restaurant", select: "name" } }).sort({ createdAt: -1 }).lean(),
        Restaurant.find({ owner: selectedUser._id }).sort({ createdAt: -1 }).lean(),
      ]);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1c1917]">User Activity</h1>
        <p className="mt-1 text-sm text-stone-600">
          Select a user to inspect their reviews, ratings, comments, and restaurant submissions.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Users List */}
        <div className="rounded-3xl border border-orange-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 px-2 text-xs font-bold uppercase tracking-wide text-stone-500">
            All Users ({users.length})
          </h2>
          <ul className="max-h-[540px] space-y-1 overflow-y-auto">
            {users.map((u) => {
              const id = String(u._id);
              const active = id === selectedId;
              return (
                <li key={id}>
                  <Link
                    href={`/admin/activity?user=${id}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                      active ? "bg-orange-500 text-white" : "hover:bg-orange-50 text-[#1c1917]"
                    }`}
                  >
                    <User size={16} className="shrink-0" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{u.name}</p>
                      <p className={`truncate text-[11px] ${active ? "text-orange-100" : "text-stone-500"}`}>
                        {u.role} · {u.email}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Selected User Activity Timeline */}
        <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
          {!selectedUser ? (
            <p className="py-12 text-center text-sm text-stone-500">
              Click any user on the left to view their complete activity history.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-orange-100 pb-4">
                <h2 className="font-serif text-2xl font-bold text-[#1c1917]">{selectedUser.name}</h2>
                <p className="text-sm text-stone-600">
                  {selectedUser.email} · Joined {formatDate(selectedUser.createdAt)} · Role:{" "}
                  <strong className="capitalize">{selectedUser.role}</strong>
                </p>
              </div>

              {/* Reviews */}
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[#1c1917]">
                  <Star size={16} className="text-orange-500" /> Reviews Submitted ({reviews.length})
                </h3>
                {!reviews.length ? (
                  <p className="text-xs text-stone-500">No reviews submitted.</p>
                ) : (
                  <ul className="space-y-2">
                    {reviews.map((r) => (
                      <li key={String(r._id)} className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-sm">
                        <div className="flex justify-between gap-2 text-xs text-stone-500">
                          <strong className="text-[#1c1917]">
                            {r.restaurant?.name || "Restaurant"} · {r.rating}★ {r.anonymous ? "(Anonymous)" : ""}
                          </strong>
                          <span>{formatDate(r.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-stone-700">{r.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Comments */}
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[#1c1917]">
                  <MessageSquare size={16} className="text-orange-500" /> Comments &amp; Replies ({comments.length})
                </h3>
                {!comments.length ? (
                  <p className="text-xs text-stone-500">No comments posted.</p>
                ) : (
                  <ul className="space-y-2">
                    {comments.map((c) => (
                      <li key={String(c._id)} className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-sm">
                        <div className="flex justify-between gap-2 text-xs text-stone-500">
                          <strong className="text-[#1c1917]">
                            On {c.review?.restaurant?.name || "review"} {c.anonymous ? "(Anonymous)" : ""}
                          </strong>
                          <span>{formatDate(c.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-stone-700">{c.body}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Submissions */}
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-[#1c1917]">
                  <Store size={16} className="text-orange-500" /> Restaurant Submissions ({submissions.length})
                </h3>
                {!submissions.length ? (
                  <p className="text-xs text-stone-500">No restaurant submissions.</p>
                ) : (
                  <ul className="space-y-2">
                    {submissions.map((s) => (
                      <li key={String(s._id)} className="flex justify-between gap-2 rounded-xl border border-stone-100 bg-stone-50 p-3 text-sm">
                        <span>
                          <strong className="text-[#1c1917]">{s.name}</strong> · {s.address}
                        </span>
                        <span className="capitalize text-xs font-semibold text-orange-600">{s.status}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
