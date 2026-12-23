import { Review, ReviewComment } from "@/models";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { reviewCommentSchema } from "@/validations";

export const GET = route({}, async ({ params }) => {
  const comments = await ReviewComment.find({ review: params.id, status: "approved" })
    .populate("user", "name avatar")
    .sort({ createdAt: 1 })
    .lean();

  // Never expose real identity of anonymous comments publicly
  return {
    comments: comments.map((c) => ({
      _id: String(c._id),
      body: c.body,
      anonymous: Boolean(c.anonymous),
      createdAt: c.createdAt,
      authorName: c.anonymous ? "Anonymous" : (c.user?.name || "Reviewer"),
      authorAvatar: c.anonymous ? "" : (c.user?.avatar || ""),
    })),
  };
});

export const POST = route({ roles: ["reviewer"], schema: reviewCommentSchema }, async ({ user, params, body }) => {
  const review = await Review.findById(params.id).lean();
  if (!review || review.status !== "approved") {
    throw new AppError("Review not found", 404);
  }

  const comment = await ReviewComment.create({
    review: review._id,
    user: user.id,
    body: body.body,
    anonymous: Boolean(body.anonymous),
  });

  return {
    comment: {
      _id: String(comment._id),
      body: comment.body,
      anonymous: comment.anonymous,
      createdAt: comment.createdAt,
      authorName: comment.anonymous ? "Anonymous" : user.name,
      authorAvatar: comment.anonymous ? "" : (user.avatar || ""),
    },
  };
});
