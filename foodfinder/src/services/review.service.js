import { Review, Restaurant, Food, Report, VisitVerification } from "@/models";
import { AppError, notFoundError } from "@/lib/errors";
import { VERIFIED_VISIT_DAYS, PAGE_SIZE } from "@/constants";
import { recalculateForReview } from "./rating.service";
import { notify } from "./notification.service";

const SORTS = { newest: { createdAt: -1 }, highest: { rating: -1, createdAt: -1 }, lowest: { rating: 1, createdAt: -1 }, helpful: { helpfulCount: -1, createdAt: -1 } };
const populateReview = (query) =>
  query.populate("user", "name avatar").populate("foodsOrdered", "name").populate("foodRatings.food", "name");

/** Replaces reactor id lists with the viewer's own state and hides author identity for anonymous reviews. */
export function presentReview({ likes = [], helpful = [], ...review }, viewer) {
  const mine = (list) => Boolean(viewer) && list.some((id) => String(id) === viewer.id);
  const isOwn = Boolean(viewer) && String(review.user?._id || review.user) === viewer.id;
  const user = review.anonymous && !isOwn ? null : review.user;
  return { ...review, user, liked: mine(likes), markedHelpful: mine(helpful), isAnonymous: Boolean(review.anonymous) };
}

export async function listReviews(filter, { sort, verified, page = 1, limit = PAGE_SIZE } = {}, viewer) {
  const query = { status: "approved", ...filter };
  if (verified === "yes") query.verified = true;
  if (verified === "no") query.verified = false;
  const current = Math.max(1, Math.trunc(Number(page)) || 1);
  const [docs, total] = await Promise.all([
    populateReview(Review.find(query).sort(Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.newest).skip((current - 1) * limit).limit(limit)).lean(),
    Review.countDocuments(query),
  ]);
  return { items: docs.map((d) => presentReview(d, viewer)), total, page: current, pages: Math.max(1, Math.ceil(total / limit)) };
}

export async function mostHelpfulReviews(limit = 3) {
  const approvedIds = await Restaurant.distinct("_id", { status: "approved" });
  const docs = await populateReview(Review.find({ status: "approved", helpfulCount: { $gt: 0 }, restaurant: { $in: approvedIds } }).sort({ helpfulCount: -1, createdAt: -1 }).limit(limit))
    .populate("restaurant", "name slug").lean();
  return docs.map((d) => presentReview(d));
}

async function assertFoodsBelong(restaurantId, data) {
  const ids = [...new Set([...data.foodsOrdered, ...data.foodRatings.map((f) => f.food)])];
  if (new Set(data.foodRatings.map((f) => f.food)).size !== data.foodRatings.length) throw new AppError("Each dish can be rated once", 422);
  if ((await Food.countDocuments({ _id: { $in: ids }, restaurant: restaurantId })) !== ids.length)
    throw new AppError("Those dishes are not on this restaurant's menu", 422);
}

const unusedVisit = (userId, restaurantId) => ({
  user: userId, restaurant: restaurantId, review: null,
  createdAt: { $gte: new Date(Date.now() - VERIFIED_VISIT_DAYS * 24 * 60 * 60 * 1000) },
});

export async function createReview(userId, { restaurant: restaurantId, ...data }) {
  const restaurant = await Restaurant.findOne({ _id: restaurantId, status: "approved" }).lean();
  if (!restaurant) throw notFoundError("Restaurant");
  await assertFoodsBelong(restaurantId, data);

  const latest = await Review.findOne({ user: userId, restaurant: restaurantId }).sort({ visitNumber: -1 }).lean();
  const visit = await VisitVerification.findOne(unusedVisit(userId, restaurantId)).sort({ createdAt: -1 });
  if (latest && !(visit && visit.createdAt > latest.createdAt))
    throw new AppError("You have already reviewed this restaurant. Edit that review, or check in on a new visit to add another.", 409);

  // The unique index on (user, restaurant, visitNumber) stops concurrent duplicates.
  const review = await Review.create({ ...data, user: userId, restaurant: restaurantId, visitNumber: (latest?.visitNumber ?? 0) + 1 });
  if (visit) {
    const claimed = await VisitVerification.updateOne({ _id: visit._id, review: null }, { review: review._id });
    if (claimed.modifiedCount) await Review.updateOne({ _id: review._id }, { verified: true });
  }
  await recalculateForReview(review);
  await notify(restaurant.owner, `New ${review.rating}-star review for ${restaurant.name}`, `/owner/reviews?restaurant=${restaurant._id}`);
  return review;
}

async function getOwnReview(reviewId, userId) {
  const review = await Review.findOne({ _id: reviewId, user: userId });
  if (!review) throw notFoundError("Review");
  if (review.status === "removed") throw new AppError("This review was removed by a moderator", 403);
  return review;
}

export async function updateReview(reviewId, userId, { restaurant, ...data }) {
  const review = await getOwnReview(reviewId, userId);
  await assertFoodsBelong(review.restaurant, data);
  const previousFoods = review.foodRatings.map((f) => f.food);
  review.set(data);
  await review.save();
  await recalculateForReview(review, previousFoods);
}

export async function deleteReview(reviewId, userId) {
  const review = await getOwnReview(reviewId, userId);
  await Promise.all([
    review.deleteOne(),
    Report.deleteMany({ review: review._id }),
    VisitVerification.updateOne({ review: review._id }, { review: null }),
  ]);
  await recalculateForReview(review);
}

export async function toggleReaction(reviewId, user, type) {
  const field = type === "like" ? "likes" : "helpful";
  const counter = type === "like" ? "likeCount" : "helpfulCount";
  const base = { _id: reviewId, status: "approved", user: { $ne: user.id } };
  const options = { returnDocument: "after", timestamps: false };

  // Conditional updates keep the counter exact even under concurrent clicks.
  let review = await Review.findOneAndUpdate({ ...base, [field]: { $ne: user.id } }, { $push: { [field]: user.id }, $inc: { [counter]: 1 } }, options);
  const active = Boolean(review);
  if (!review) review = await Review.findOneAndUpdate({ ...base, [field]: user.id }, { $pull: { [field]: user.id }, $inc: { [counter]: -1 } }, options);
  if (!review) throw new AppError("You cannot react to this review", 403);

  if (active) {
    const restaurant = await Restaurant.findById(review.restaurant).select("slug name").lean();
    const verb = type === "like" ? "liked your review" : "found your review helpful";
    await notify(review.user, `${user.name} ${verb} of ${restaurant.name}`, `/restaurants/${restaurant.slug}#reviews`, `${type}:${reviewId}:${user.id}`);
  }
  return { active, count: review[counter] };
}

/** Owners can only write the reply sub-document; the review itself is never touched. */
export async function saveReply(reviewId, ownerId, text) {
  const review = await Review.findOne({ _id: reviewId, status: "approved" }).lean();
  const restaurant = review && (await Restaurant.findOne({ _id: review.restaurant, owner: ownerId }).lean());
  if (!restaurant) throw notFoundError("Review");
  const now = new Date();
  await Review.updateOne({ _id: reviewId }, { reply: { text, createdAt: review.reply?.createdAt ?? now, updatedAt: now } }, { timestamps: false });
  if (!review.reply) await notify(review.user, `${restaurant.name} replied to your review`, `/restaurants/${restaurant.slug}#reviews`);
}
