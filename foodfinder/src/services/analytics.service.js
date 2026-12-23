import { Restaurant, Review, Food, User, Report } from "@/models";

const MONTHS = 6;

function lastMonths() {
  const now = new Date();
  return Array.from({ length: MONTHS }, (_, i) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (MONTHS - 1 - i), 1)));
}

async function monthlyReviews(match) {
  const months = lastMonths();
  const rows = await Review.aggregate([
    { $match: { ...match, createdAt: { $gte: months[0] } } },
    { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, reviews: { $sum: 1 }, rating: { $avg: "$rating" } } },
  ]);
  return months.map((date) => {
    const row = rows.find((r) => r._id === date.toISOString().slice(0, 7));
    return { month: date.toLocaleString("en", { month: "short", timeZone: "UTC" }), reviews: row?.reviews ?? 0, rating: row ? Math.round(row.rating * 10) / 10 : null };
  });
}

export async function ownerAnalytics(ownerId, restaurantId) {
  const all = await Restaurant.find({ owner: ownerId }).lean();
  // Filtering the owner's own list means a foreign restaurant id yields nothing.
  const scoped = restaurantId ? all.filter((r) => String(r._id) === restaurantId) : all;
  const ids = scoped.map((r) => r._id);
  const match = { restaurant: { $in: ids }, status: "approved" };
  const sum = (key) => scoped.reduce((total, r) => total + r[key], 0);
  const distribution = [1, 2, 3, 4, 5].map((star) => ({ star: `${star}★`, count: scoped.reduce((t, r) => t + r.ratingCounts[star - 1], 0) }));
  const totalReviews = sum("reviewCount");
  const [monthly, foods, recent] = await Promise.all([
    monthlyReviews(match),
    Food.find({ restaurant: { $in: ids }, reviewCount: { $gt: 0 } }).sort({ reviewCount: -1 }).limit(10).lean(),
    Review.find(match).sort({ createdAt: -1 }).limit(5).populate("user", "name").populate("restaurant", "name").select("-likes -helpful").lean(),
  ]);
  return {
    restaurants: all,
    totals: {
      restaurants: scoped.length, reviews: totalReviews, views: sum("viewCount"), saves: sum("wishlistCount"),
      rating: totalReviews ? (distribution.reduce((t, d, i) => t + d.count * (i + 1), 0) / totalReviews).toFixed(1) : "–",
    },
    distribution, monthly, recent,
    foods: foods.map((f) => ({ name: f.name, rating: f.avgRating, reviews: f.reviewCount })),
  };
}

export async function platformStats() {
  const { ReviewComment } = await import("@/models");
  const [
    users, owners, restaurants, pending, reviews, openReports,
    nearUni, inCity, comments, monthly,
  ] = await Promise.all([
    User.countDocuments({ role: "reviewer" }),
    User.countDocuments({ role: "owner" }),
    Restaurant.countDocuments(),
    Restaurant.countDocuments({ status: "pending" }),
    Review.countDocuments({ status: "approved" }),
    Report.countDocuments({ status: { $in: ["open", "investigating"] } }),
    Restaurant.countDocuments({ placement: "near_university" }),
    Restaurant.countDocuments({ placement: "in_city" }),
    ReviewComment.countDocuments({ status: "approved" }),
    monthlyReviews({ status: "approved" }),
  ]);
  const activities = reviews + comments + restaurants;
  return {
    totals: { users, owners, restaurants, pending, reviews, openReports, nearUni, inCity, activities },
    placementChart: [
      { category: "Near University", count: nearUni },
      { category: "In City", count: inCity },
    ],
    monthly,
  };
}
