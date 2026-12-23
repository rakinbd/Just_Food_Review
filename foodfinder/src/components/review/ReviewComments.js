"use client";

import { useRef, useState } from "react";
import { CornerDownRight, MessageCircle, Send, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/utils";

export default function ReviewComments({ reviewId, viewer }) {
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [body, setBody] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canComment = viewer?.role === "reviewer";

  async function ensureLoaded() {
    if (loaded) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}/comments`);
      const data = await res.json();
      if (res.ok) setComments(data.comments || []);
    } catch {
      // ignore silently
    } finally {
      setLoaded(true);
      setLoading(false);
    }
  }

  async function handleToggle() {
    const next = !open;
    setOpen(next);
    if (next) {
      await ensureLoaded();
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }

  async function handleReplyTo(authorName) {
    setOpen(true);
    await ensureLoaded();
    setBody((prev) => (prev.startsWith(`@${authorName} `) ? prev : `@${authorName} ${prev}`));
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: body.trim(), anonymous }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post reply");
      setComments((prev) => [...prev, data.comment]);
      setBody("");
      setAnonymous(false);
      toast.success(anonymous ? "Replied anonymously" : "Reply posted");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-3 border-t border-stone-200 pt-2.5">
      {/* Facebook-style Action Bar */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={handleToggle}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-stone-600 transition hover:bg-orange-50 hover:text-orange-600"
        >
          <MessageCircle size={15} />
          {open
            ? "Hide replies"
            : loaded && comments.length > 0
              ? `Reply · ${comments.length}`
              : "Reply"}
        </button>
      </div>

      {/* Comments Thread */}
      {open && (
        <div className="mt-3 space-y-2.5">
          {loading ? (
            <p className="pl-2 text-xs text-stone-500">Loading replies...</p>
          ) : comments.length === 0 ? (
            <p className="pl-2 text-xs text-stone-400">No replies yet. Be the first to reply!</p>
          ) : (
            <ul className="space-y-2.5">
              {comments.map((c) => {
                const displayName = c.anonymous ? "Anonymous" : c.authorName;
                return (
                  <li key={c._id} className="flex items-start gap-2.5">
                    {/* Avatar Circle */}
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                      {c.anonymous ? (
                        <ShieldCheck size={15} />
                      ) : c.authorAvatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={c.authorAvatar}
                          alt={displayName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        displayName?.[0]?.toUpperCase() || <User size={14} />
                      )}
                    </div>

                    {/* Facebook-style Rounded Comment Bubble */}
                    <div className="min-w-0 flex-1">
                      <div className="inline-block max-w-full rounded-2xl bg-stone-100 px-3.5 py-2 text-sm">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-bold text-[#1c1917]">
                            {displayName}
                          </span>
                          {c.anonymous && (
                            <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-medium text-stone-500">
                              Anonymous
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 whitespace-pre-line break-words text-[13px] text-stone-800">
                          {c.body}
                        </p>
                      </div>

                      {/* Tiny Metadata + Reply link underneath bubble */}
                      <div className="mt-0.5 flex items-center gap-3 pl-2 text-[11px] text-stone-500">
                        <span>{formatDate(c.createdAt)}</span>
                        {canComment && (
                          <button
                            type="button"
                            onClick={() => handleReplyTo(displayName)}
                            className="inline-flex cursor-pointer items-center gap-0.5 font-semibold text-stone-600 hover:text-orange-600 hover:underline"
                          >
                            <CornerDownRight size={11} /> Reply
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {/* Inline Facebook-style Reply Box (Reviewers only) */}
          {canComment && (
            <form onSubmit={handleSubmit} className="flex items-start gap-2.5 pt-1">
              <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                {anonymous ? (
                  <ShieldCheck size={15} />
                ) : (
                  viewer?.name?.[0]?.toUpperCase() || <User size={14} />
                )}
              </div>

              <div className="flex-1 rounded-2xl border border-stone-200 bg-stone-50 px-3 py-2 focus-within:border-orange-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-orange-100">
                <input
                  ref={inputRef}
                  type="text"
                  maxLength={1000}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={anonymous ? "Write an anonymous reply..." : "Write a reply..."}
                  className="w-full bg-transparent text-sm text-[#1c1917] outline-none placeholder:text-stone-400"
                />
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-200/70 pt-1.5">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-stone-600">
                    <input
                      type="checkbox"
                      checked={anonymous}
                      onChange={(e) => setAnonymous(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-stone-300 accent-orange-600"
                    />
                    Reply anonymously
                  </label>
                  <button
                    type="submit"
                    disabled={submitting || !body.trim()}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-orange-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-orange-500 disabled:opacity-40"
                  >
                    <Send size={11} /> {submitting ? "Sending..." : "Send"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
