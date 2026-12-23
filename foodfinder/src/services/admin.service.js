import { Restaurant, User, Review, Report, Category, Food, ModerationLog } from "@/models";
import { AppError, notFoundError } from "@/lib/errors";
import { slugify, escapeRegex } from "@/utils";
import { recalculateForReview } from "./rating.service";
import { notify } from "./notification.service";

const log = (admin, action, targetType, targetId, note) => ModerationLog.create({ admin, action, targetType, targetId, note });

const RESTAURANT_ACTIONS = {
  approve: { set: { status: "approved", adminNote: "" }, message: "was approved and is now public" },
  reject: { set: { status: "rejected" }, message: "was rejected" },
  suspend: { set: { status: "suspended", featured: false }, message: "was suspended" },
  request_changes: { set: { status: "pending" }, message: "needs changes before approval" },
  feature: { set: { featured: true } },
  unfeature: { set: { featured: false } },
};

export async function moderateRestaurant(adminId, id, { action, note }) {
  const change = RESTAURANT_ACTIONS[action];
  if (!change) throw new AppError("Unsupported action");
  if (["reject", "request_changes"].includes(action) && !note) throw new AppError("Add a note explaining why");
  const set = { ...change.set, ...(["reject", "suspend", "request_changes"].includes(action) && { adminNote: note }) };
  const restaurant = await Restaurant.findByIdAndUpdate(id, set, { returnDocument: "after" });
  if (!restaurant) throw notFoundError("Restaurant");
  if (change.message) await notify(restaurant.owner, `${restaurant.name} ${change.message}${note ? `: ${note}` : ""}`, "/owner/restaurants");
  await log(adminId, action, "Restaurant", id, note);
}

export async function moderateUser(adminId, id, { action, note }) {
  if (!["suspend", "unsuspend"].includes(action)) throw new AppError("Unsupported action");
  const user = await User.findOne({ _id: id, role: { $ne: "admin" } });
  if (!user) throw notFoundError("User");
  user.suspended = action === "suspend";
  user.sessionVersion += 1;
  await user.save();
  if (user.suspended && user.role === "owner")
    await Restaurant.updateMany({ owner: id, status: { $in: ["approved", "pending"] } }, { status: "suspended", featured: false, adminNote: "Owner account suspended" });
  await log(adminId, action, "User", id, note);
}

async function setReviewStatus(adminId, review, status, note) {
  review.status = status;
  await review.save();
  await recalculateForReview(review);
  await log(adminId, status === "removed" ? "remove" : "restore", "Review", review._id, note);
}

export async function moderateReview(adminId, id, { action, note }) {
  if (!["remove", "restore"].includes(action)) throw new AppError("Unsupported action");
  const review = await Review.findById(id);
  if (!review) throw notFoundError("Review");
  await setReviewStatus(adminId, review, action === "remove" ? "removed" : "approved", note);
  if (action === "remove") await notify(review.user, `Your review "${review.title}" was removed by a moderator`, "/reviewer/reviews");
}

export async function moderateReport(adminId, id, { action, note }) {
  const status = { investigate: "investigating", dismiss: "dismissed", uphold: "actioned" }[action];
  if (!status) throw new AppError("Unsupported action");
  const report = await Report.findById(id);
  if (!report) throw notFoundError("Report");
  if (action === "uphold") {
    const review = await Review.findById(report.review);
    if (review && review.status !== "removed") await moderateReview(adminId, review._id, { action: "remove", note });
  }
  report.status = status;
  await report.save();
  await notify(report.reporter, `Your report (${report.reason}) is now: ${status}`, "/reviewer/notifications");
  await log(adminId, action, "Report", id, note);
}

export async function saveCategory(data, id) {
  const slug = slugify(data.name);
  const clash = await Category.findOne({ slug, _id: { $ne: id } });
  if (clash) throw new AppError("A category with this name already exists", 409);
  if (!id) return Category.create({ ...data, slug });
  return Category.findByIdAndUpdate(id, { ...data, slug });
}

export async function deleteCategory(id) {
  if ((await Restaurant.exists({ categories: id })) || (await Food.exists({ category: id })))
    throw new AppError("This category is in use", 409);
  await Category.findByIdAndDelete(id);
}

export function searchUsers({ q, role }) {
  const filter = role ? { role } : {};
  if (q) filter.$or = [{ name: new RegExp(escapeRegex(q), "i") }, { email: new RegExp(escapeRegex(q), "i") }];
  return User.find(filter).sort({ createdAt: -1 }).limit(100).lean();
}
