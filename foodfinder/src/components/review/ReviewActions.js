"use client";

import { useState } from "react";
import Link from "next/link";
import { Flag, Heart, ThumbsUp } from "lucide-react";
import { useAction } from "@/hooks/useAction";
import ActionButton from "@/components/common/ActionButton";
import SmartForm from "@/components/forms/SmartForm";
import { REPORT_REASONS } from "@/constants";
import ReviewForm from "./ReviewForm";

export default function ReviewActions({ review, viewer, own, foods }) {
  const [panel, setPanel] = useState(null);
  const { run, pending } = useAction();
  const react = (type) => run(`/api/reviews/${review._id}/reaction`, { body: { type } });
  const canReact = viewer?.role === "reviewer" && !own;
  const restaurantId = review.restaurant?._id ?? review.restaurant;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {canReact ? (
          <>
            <button className="btn-secondary" disabled={pending} aria-pressed={review.liked} onClick={() => react("like")}>
              <Heart size={14} className={review.liked ? "fill-brand text-brand" : ""} /> Like ({review.likeCount})
            </button>
            <button className="btn-secondary" disabled={pending} aria-pressed={review.markedHelpful} onClick={() => react("helpful")}>
              <ThumbsUp size={14} className={review.markedHelpful ? "fill-brand text-brand" : ""} /> Helpful ({review.helpfulCount})
            </button>
            <button className="btn text-stone-500" onClick={() => setPanel(panel === "report" ? null : "report")}><Flag size={14} /> Report</button>
          </>
        ) : (
          <span className="text-stone-500">{review.likeCount} likes · {review.helpfulCount} found this helpful{!viewer && <> · <Link href="/login" className="text-brand">Log in to react</Link></>}</span>
        )}
        {own && viewer.role === "reviewer" && (
          <>
            <button className="btn-secondary" onClick={() => setPanel(panel === "edit" ? null : "edit")}>Edit</button>
            <ActionButton url={`/api/reviews/${review._id}`} method="DELETE" confirm="Delete this review?" success="Review deleted" className="btn-danger">Delete</ActionButton>
          </>
        )}
      </div>
      {panel === "edit" && <div className="mt-3"><ReviewForm restaurantId={restaurantId} foods={foods} review={review} onDone={() => setPanel(null)} /></div>}
      {panel === "report" && (
        <SmartForm className="mt-3 rounded-xl bg-stone-50 p-4" url="/api/reports" submitLabel="Send report" success="Report sent to moderators" initial={{ review: review._id }}
          fields={[
            { name: "review", type: "hidden" },
            { name: "reason", type: "select", label: "Reason", options: REPORT_REASONS.map((r) => ({ value: r, label: r })) },
            { name: "description", type: "textarea", label: "Details (optional)", maxLength: 500 },
          ]} />
      )}
    </div>
  );
}
