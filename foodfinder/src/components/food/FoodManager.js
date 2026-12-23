"use client";

import { useState } from "react";
import SmartForm from "@/components/forms/SmartForm";
import ActionButton from "@/components/common/ActionButton";
import { formatPrice } from "@/utils";

export default function FoodManager({ restaurantId, foods, categories }) {
  const [editing, setEditing] = useState(null);
  const fields = [
    { name: "restaurant", type: "hidden" },
    { name: "name", label: "Food name", required: true },
    { name: "description", label: "Description", type: "textarea" },
    { name: "image", label: "Photo", type: "image" },
    { name: "price", label: "Price (৳)", type: "number", min: 0, step: "any", required: true },
    { name: "category", label: "Category", type: "select", options: categories },
    { name: "available", label: "Available", type: "checkbox" },
  ];
  const initial = editing
    ? { ...editing, restaurant: restaurantId, category: editing.category?._id }
    : { restaurant: restaurantId, available: true };
  return (
    <div className="space-y-4">
      <ul className="space-y-2">
        {foods.map((f) => (
          <li key={f._id} className="card flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
            <span><b>{f.name}</b> · {formatPrice(f.price)} · {f.category?.name}{!f.available && " · Unavailable"}</span>
            <span className="flex gap-2">
              <button className="btn-secondary" onClick={() => setEditing(f)}>Edit</button>
              <ActionButton url={`/api/foods/${f._id}`} method="DELETE" confirm={`Delete ${f.name}?`} success="Deleted" className="btn-danger">Delete</ActionButton>
            </span>
          </li>
        ))}
      </ul>
      <h2 className="text-lg">{editing ? `Edit ${editing.name}` : "Add a dish"}</h2>
      <SmartForm key={editing?._id || `new-${foods.length}`} className="card p-5" fields={fields} initial={initial}
        url={editing ? `/api/foods/${editing._id}` : "/api/foods"} method={editing ? "PUT" : "POST"}
        submitLabel={editing ? "Save dish" : "Add dish"} success={editing ? "Dish updated" : "Dish added"} />
      {editing && <button className="btn-secondary" onClick={() => setEditing(null)}>Cancel editing</button>}
    </div>
  );
}
