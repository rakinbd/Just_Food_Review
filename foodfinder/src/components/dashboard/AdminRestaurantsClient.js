"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, GraduationCap, Pencil, Plus, Search, Store, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import ImageInput from "@/components/forms/ImageInput";

const EMPTY_FORM = {
  name: "",
  description: "",
  placement: "in_city",
  nearbyUniversity: "",
  address: "",
  city: "Jessore",
  area: "",
  phone: "",
  email: "",
  openingTime: "10:00",
  closingTime: "22:00",
  priceRange: 2,
  coverImage: "",
  facilitiesText: "",
  additionalInfo: "",
};

export default function AdminRestaurantsClient({ initialRestaurants }) {
  const router = useRouter();
  const [items, setItems] = useState(initialRestaurants);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const filtered = items.filter((r) => {
    const matchesFilter = filter === "all" || (r.placement || "in_city") === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.name?.toLowerCase().includes(q) ||
      r.address?.toLowerCase().includes(q) ||
      r.area?.toLowerCase().includes(q) ||
      r.nearbyUniversity?.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(r) {
    setEditingId(r._id);
    setForm({
      name: r.name || "",
      description: r.description || "",
      placement: r.placement || "in_city",
      nearbyUniversity: r.nearbyUniversity || "",
      address: r.address || "",
      city: r.city || "Jessore",
      area: r.area || "",
      phone: r.phone || "",
      email: r.email || "",
      openingTime: r.openingTime || "10:00",
      closingTime: r.closingTime || "22:00",
      priceRange: r.priceRange || 2,
      coverImage: r.coverImage || "",
      facilitiesText: (r.facilities || []).join(", "),
      additionalInfo: r.additionalInfo || "",
    });
    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      placement: form.placement,
      nearbyUniversity: form.nearbyUniversity,
      address: form.address,
      city: form.city || "Jessore",
      area: form.area || form.city || "Jessore",
      phone: form.phone,
      email: form.email,
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      priceRange: Number(form.priceRange),
      coverImage: form.coverImage,
      facilities: form.facilitiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      additionalInfo: form.additionalInfo,
    };

    try {
      const url = editingId ? `/api/admin/restaurants/${editingId}` : "/api/admin/restaurants";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save restaurant");

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? data.restaurant : x)));
        toast.success("Restaurant updated");
      } else {
        setItems((prev) => [data.restaurant, ...prev]);
        toast.success("Restaurant added");
      }
      setShowForm(false);
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/restaurants/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete restaurant");
      setItems((prev) => prev.filter((x) => x._id !== id));
      toast.success("Restaurant deleted");
      router.refresh();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#1c1917]">Restaurants Management</h1>
          <p className="mt-1 text-sm text-stone-600">
            Add, edit, categorize (Near University / In City), and delete restaurants.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-500"
        >
          <Plus size={16} /> Add Restaurant
        </button>
      </div>

      {/* Add / Edit Form Panel */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-3xl border border-orange-200 bg-white p-6 shadow-md"
        >
          <div className="flex items-center justify-between border-b border-orange-100 pb-3">
            <h2 className="font-serif text-xl font-bold text-[#1c1917]">
              {editingId ? "Edit Restaurant" : "Add New Restaurant"}
            </h2>
            <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer p-1 text-stone-500 hover:text-ink">
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="label">
              Restaurant Name
              <input className="field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="label">
              Category
              <select className="field" value={form.placement} onChange={(e) => setForm({ ...form, placement: e.target.value })}>
                <option value="near_university">Near University</option>
                <option value="in_city">In City</option>
              </select>
            </label>
            <label className="label sm:col-span-2">
              Description
              <textarea className="field" rows={3} required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <label className="label">
              Full Address
              <input className="field" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </label>
            <label className="label">
              Nearby University (optional)
              <input className="field" value={form.nearbyUniversity} onChange={(e) => setForm({ ...form, nearbyUniversity: e.target.value })} />
            </label>
            <label className="label">
              Area
              <input className="field" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
            </label>
            <label className="label">
              City
              <input className="field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </label>
            <label className="label">
              Contact Number
              <input className="field" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </label>
            <label className="label">
              Email Address
              <input className="field" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="label">
              Opening Time
              <input className="field" type="time" value={form.openingTime} onChange={(e) => setForm({ ...form, openingTime: e.target.value })} />
            </label>
            <label className="label">
              Closing Time
              <input className="field" type="time" value={form.closingTime} onChange={(e) => setForm({ ...form, closingTime: e.target.value })} />
            </label>
            <label className="label">
              Price Range
              <select className="field" value={form.priceRange} onChange={(e) => setForm({ ...form, priceRange: Number(e.target.value) })}>
                <option value={1}>Budget (৳)</option>
                <option value={2}>Moderate (৳৳)</option>
                <option value={3}>Premium (৳৳৳)</option>
              </select>
            </label>
            <label className="label">
              Facilities (comma separated)
              <input className="field" placeholder="AC, WiFi, Family Seating" value={form.facilitiesText} onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })} />
            </label>
            <div className="sm:col-span-2">
              <ImageInput label="Cover Image" value={form.coverImage} onChange={(v) => setForm({ ...form, coverImage: v })} />
            </div>
            <label className="label sm:col-span-2">
              Additional Information
              <textarea className="field" rows={2} value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} />
            </label>
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="rounded-full bg-orange-600 px-6 py-2 text-sm font-semibold text-white hover:bg-orange-500 disabled:opacity-60">
              {saving ? "Saving..." : editingId ? "Save Changes" : "Add Restaurant"}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-stone-300 px-5 py-2 text-sm font-medium text-stone-600 hover:bg-stone-50">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute top-3 left-3 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search restaurants by name or location..."
            className="w-full rounded-full border border-orange-200 bg-white py-2 pr-4 pl-9 text-sm outline-none focus:border-orange-500"
          />
        </div>
        <div className="flex gap-2">
          {[
            ["all", "All"],
            ["near_university", "Near University"],
            ["in_city", "In City"],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition ${
                filter === k ? "bg-orange-500 text-white" : "border border-orange-200 bg-white text-stone-700 hover:bg-orange-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Restaurants List */}
      <div className="overflow-x-auto rounded-3xl border border-orange-100 bg-white shadow-sm">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-orange-100 bg-orange-50/70 text-xs uppercase text-stone-600">
            <tr>
              <th className="px-4 py-3">Restaurant</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.map((r) => (
              <tr key={r._id} className="hover:bg-orange-50/40">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-orange-50">
                      {r.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={r.coverImage} alt={r.name} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-orange-300"><Store size={18} /></div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-[#1c1917]">{r.name}</p>
                      <p className="text-xs text-stone-500">★ {r.avgRating?.toFixed(1) || "0.0"} ({r.reviewCount || 0})</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {r.placement === "near_university" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      <GraduationCap size={12} /> Near University
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                      <Building2 size={12} /> In City
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs text-stone-600">{r.address || r.area || r.city}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                    r.status === "approved" ? "bg-green-100 text-green-800" : r.status === "pending" ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-700"
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button type="button" onClick={() => openEdit(r)} className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-orange-300 px-3 py-1 text-xs font-semibold text-orange-600 hover:bg-orange-50">
                      <Pencil size={12} /> Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(r._id, r.name)} className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100">
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-sm text-stone-500">
                  No restaurants match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
