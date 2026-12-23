"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Store, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/utils";

export default function OwnerApplicationsClient({ initialApplications }) {
  const router = useRouter();
  const [apps, setApps] = useState(initialApplications);
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState("");

  async function moderate(id, action) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/restaurants/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, note: notes[id] || "" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      const nextStatus = action === "approve" ? "approved" : action === "reject" ? "rejected" : undefined;
      setApps((prev) =>
        prev.map((a) =>
          a._id === id
            ? { ...a, status: nextStatus || a.status, adminNote: notes[id] || a.adminNote }
            : a
        )
      );
      toast.success(`Application ${action === "approve" ? "approved" : "rejected"}`);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete application for "${name}"?`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/restaurants/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      setApps((prev) => prev.filter((a) => a._id !== id));
      toast.success("Application deleted");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#1c1917]">Owner of Restaurants</h1>
        <p className="mt-1 text-sm text-stone-600">
          Review, approve, reject, or delete restaurant owner applications submitted by users.
        </p>
      </div>

      {!apps.length ? (
        <div className="rounded-3xl border border-dashed border-orange-200 bg-white p-12 text-center text-sm text-stone-500">
          No restaurant applications submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {apps.map((a) => (
            <article key={a._id} className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-orange-50">
                    {a.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.coverImage} alt={a.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-orange-300"><Store size={26} /></div>
                    )}
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-xl font-bold text-[#1c1917]">{a.name}</h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        a.status === "approved" ? "bg-green-100 text-green-800" : a.status === "pending" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-700"
                      }`}>
                        {a.status}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                        {a.placement === "near_university" ? "Near University" : "In City"}
                      </span>
                    </div>
                    <p className="text-stone-600">
                      Owner: <strong>{a.ownerFullName || a.owner?.name || "User"}</strong> ·{" "}
                      {a.email || a.owner?.email} · {a.verifiedPhone || a.phone}
                    </p>
                    <p className="text-xs text-stone-500">
                      Address: {a.address}, {a.area}, {a.city} · Submitted {formatDate(a.createdAt)}
                    </p>
                    <p className="text-stone-700">{a.description}</p>
                    {a.adminNote && (
                      <p className="text-xs text-amber-700">Admin note: {a.adminNote}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-orange-100 pt-3">
                <input
                  type="text"
                  placeholder="Optional feedback note..."
                  value={notes[a._id] || ""}
                  onChange={(e) => setNotes({ ...notes, [a._id]: e.target.value })}
                  className="flex-1 min-w-[200px] rounded-full border border-stone-200 px-3.5 py-1.5 text-xs outline-none focus:border-orange-400"
                />
                <button
                  type="button"
                  disabled={busyId === a._id}
                  onClick={() => moderate(a._id, "approve")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-green-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-green-500 disabled:opacity-50"
                >
                  <Check size={13} /> Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === a._id}
                  onClick={() => moderate(a._id, "reject")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
                >
                  <X size={13} /> Reject
                </button>
                <button
                  type="button"
                  disabled={busyId === a._id}
                  onClick={() => handleDelete(a._id, a.name)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
