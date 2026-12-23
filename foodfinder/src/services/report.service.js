import { Report, Review, User } from "@/models";
import { AppError, notFoundError } from "@/lib/errors";
import { notify } from "./notification.service";

export async function createReport(userId, { review: reviewId, ...data }) {
  const review = await Review.findOne({ _id: reviewId, status: "approved" }).lean();
  if (!review) throw notFoundError("Review");
  if (String(review.user) === userId) throw new AppError("You cannot report your own review");
  if (await Report.exists({ reporter: userId, review: reviewId })) throw new AppError("You have already reported this review", 409);
  await Report.create({ ...data, reporter: userId, review: reviewId });
  const admins = await User.find({ role: "admin" }).select("_id").lean();
  await Promise.all(admins.map((a) => notify(a._id, `New report: ${data.reason}`, "/admin/reports")));
}
