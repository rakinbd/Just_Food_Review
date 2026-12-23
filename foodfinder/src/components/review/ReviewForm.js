"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useAction } from "@/hooks/useAction";
import ImageInput from "@/components/forms/ImageInput";
import StarInput from "./StarInput";

const QUICK_TAGS = [
  "Tasty",
  "Budget Friendly",
  "Clean",
  "Slow Service",
  "Good for Friends",
  "Family Friendly",
];

export default function ReviewForm({ restaurantId, foods, review, onDone }) {
  const initialRatings = Object.fromEntries(
    (review?.foodRatings || []).filter((f) => f.food).map((f) => [f.food._id, f.rating])
  );
  const [form, setForm] = useState({
    rating: review?.rating || 0,
    body: review?.body || "",
    tags: review?.tags || [],
    anonymous: Boolean(review?.anonymous),
    images: review?.images || [],
    foodsOrdered: review?.foodsOrdered?.map((f) => f._id) || [],
  });
  const [ratings, setRatings] = useState(initialRatings);
  const { run, pending } = useAction();
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  function toggleFood(id, checked) {
    set(
      "foodsOrdered",
      checked ? [...form.foodsOrdered, id] : form.foodsOrdered.filter((f) => f !== id)
    );
    if (!checked) setRatings(({ [id]: _, ...rest }) => rest);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.rating) return toast.error("Choose an overall star rating");
    const foodRatings = Object.entries(ratings)
      .filter(([, r]) => r)
      .map(([food, rating]) => ({ food, rating }));
    const result = await run(review ? `/api/reviews/${review._id}` : "/api/reviews", {
      method: review ? "PUT" : "POST",
      body: { ...form, title: "", foodRatings, restaurant: restaurantId },
      success: review ? "Review updated" : form.anonymous ? "Review published anonymously" : "Review published",
    });
    if (result) onDone?.();
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-5">
      <div>
        <span className="label">Overall rating</span>
        <StarInput label="Overall rating" value={form.rating} onChange={(v) => set("rating", v)} />
      </div>

      <label className="label">
        Your review
        <textarea
          className="field"
          rows={4}
          required
          minLength={1}
          maxLength={3000}
          placeholder="Share your honest experience about the food, price, and service..."
          value={form.body}
          onChange={(e) => set("body", e.target.value)}
        />
      </label>

      <div>
        <span className="label mb-1.5 block">Quick Tags (optional)</span>
        <div className="flex flex-wrap gap-2">
          {QUICK_TAGS.map((tag) => {
            const active = form.tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  set(
                    "tags",
                    active ? form.tags.filter((t) => t !== tag) : [...form.tags, tag]
                  )
                }
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-orange-500 bg-orange-500 text-white"
                    : "border-stone-200 bg-white text-stone-600 hover:border-orange-300 hover:text-orange-600"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-orange-200 bg-orange-50/70 px-3.5 py-2.5 text-sm text-stone-700 transition hover:bg-orange-50">
        <input
          type="checkbox"
          checked={form.anonymous}
          onChange={(e) => set("anonymous", e.target.checked)}
          className="h-4 w-4 rounded border-stone-300 accent-orange-600"
        />
        <ShieldCheck size={16} className="shrink-0 text-orange-500" />
        <span>
          <strong className="font-semibold text-[#1c1917]">Post anonymously</strong>
          <span className="ml-1 text-xs text-stone-500">
            (Your name will be hidden publicly)
          </span>
        </span>
      </label>

      <ImageInput
        label="Photos (up to 5)"
        multiple
        max={5}
        value={form.images}
        onChange={(v) => set("images", v)}
      />

      {foods.length > 0 && (
        <fieldset>
          <legend className="label">What did you order? (optional)</legend>
          <ul className="mt-2 space-y-1">
            {foods.map((food) => {
              const ordered = form.foodsOrdered.includes(food._id);
              return (
                <li key={food._id} className="flex flex-wrap items-center gap-3 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={ordered}
                      onChange={(e) => toggleFood(food._id, e.target.checked)}
                    />
                    {food.name}
                  </label>
                  {ordered && (
                    <StarInput
                      optional
                      size={18}
                      label={`Rating for ${food.name}`}
                      value={ratings[food._id] || 0}
                      onChange={(v) => setRatings((r) => ({ ...r, [food._id]: v }))}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </fieldset>
      )}

      <div className="flex gap-2">
        <button className="btn-primary" disabled={pending}>
          {pending ? "Publishing..." : review ? "Save changes" : "Publish review"}
        </button>
        {onDone && (
          <button type="button" className="btn-secondary" onClick={onDone}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
