import mongoose from "mongoose";
import { Restaurant, Review, Food } from "@/models";

const oid = (id) => new mongoose.Types.ObjectId(String(id));
const round = (n) => Math.round(n * 10) / 10;

export async function recalculateRestaurant(restaurantId) {
  const rows = await Review.aggregate([
    { $match: { restaurant: oid(restaurantId), status: "approved" } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
  ]);
  const ratingCounts = [1, 2, 3, 4, 5].map((star) => rows.find((r) => r._id === star)?.count ?? 0);
  const reviewCount = ratingCounts.reduce((a, b) => a + b, 0);
  const total = ratingCounts.reduce((sum, count, i) => sum + count * (i + 1), 0);
  await Restaurant.updateOne({ _id: restaurantId }, { ratingCounts, reviewCount, avgRating: reviewCount ? round(total / reviewCount) : 0 }, { timestamps: false });
}

export async function recalculateFoods(foodIds) {
  for (const foodId of new Set(foodIds.map(String))) {
    const [row] = await Review.aggregate([
      { $match: { status: "approved", "foodRatings.food": oid(foodId) } },
      { $unwind: "$foodRatings" },
      { $match: { "foodRatings.food": oid(foodId) } },
      { $group: { _id: null, avg: { $avg: "$foodRatings.rating" }, count: { $sum: 1 } } },
    ]);
    await Food.updateOne({ _id: foodId }, { avgRating: row ? round(row.avg) : 0, reviewCount: row?.count ?? 0 }, { timestamps: false });
  }
}

export async function recalculateForReview(review, previousFoodIds = []) {
  await recalculateRestaurant(review.restaurant);
  await recalculateFoods([...previousFoodIds, ...review.foodRatings.map((f) => f.food)]);
}
