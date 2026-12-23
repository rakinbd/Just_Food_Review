import mongoose from "mongoose";
import { Restaurant, Food, Category, User, Wishlist, Review, ViewStat, VisitVerification, Report } from "@/models";
import { AppError, notFoundError } from "@/lib/errors";
import { escapeRegex, slugify } from "@/utils";
import { localDateKey, openNowExpression } from "@/utils/hours";
import { PAGE_SIZE } from "@/constants";
import { recalculateFoods } from "./rating.service";
import { notify } from "./notification.service";

const DAY = 24 * 60 * 60 * 1000;
const oid = (id) => new mongoose.Types.ObjectId(String(id));
const withCategories = (docs) => Restaurant.populate(docs, { path: "categories", select: "name slug" });

const SORT_STAGES = {
  rating: { avgRating: -1, reviewCount: -1, _id: 1 },
  popular: { popularity: -1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
  price_asc: { priceRange: 1, avgRating: -1, _id: 1 },
  price_desc: { priceRange: -1, avgRating: -1, _id: 1 },
  nearest: { distance: 1, _id: 1 },
};

const popularity = { $add: [{ $multiply: ["$reviewCount", 3] }, { $multiply: ["$wishlistCount", 2] }, { $multiply: ["$viewCount", 0.05] }] };

export async function searchRestaurants(params = {}) {
  const match = { status: "approved" };
  const and = [];
  const q = String(params.q || "").trim().slice(0, 80);
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    const byFood = await Food.distinct("restaurant", { name: regex });
    and.push({ $or: [{ name: regex }, { area: regex }, { city: regex }, { address: regex }, { _id: { $in: byFood } }] });
  }
  if (params.location) {
    const regex = new RegExp(escapeRegex(String(params.location).slice(0, 80)), "i");
    and.push({ $or: [{ area: regex }, { city: regex }, { address: regex }] });
  }
  if (params.city) match.city = new RegExp(`^${escapeRegex(String(params.city))}$`, "i");
  if (params.category) {
    const category = await Category.findOne({ slug: String(params.category) }).lean();
    match.categories = category?._id ?? null;
  }
  if (Number(params.rating)) match.avgRating = { $gte: Number(params.rating) };
  if (Number(params.price)) match.priceRange = Number(params.price);
  if (params.placement === "near_university" || params.placement === "in_city") {
    match.placement = params.placement;
  }
  if (params.open === "open") and.push({ $expr: openNowExpression() });
  if (params.open === "closed") and.push({ $expr: { $not: [openNowExpression()] } });
  if (and.length) match.$and = and;

  const lat = Number(params.lat);
  const lng = Number(params.lng);
  const near = params.lat && params.lng && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const first = near
    ? { $geoNear: { near: { type: "Point", coordinates: [lng, lat] }, distanceField: "distance", maxDistance: Math.min(Number(params.radius) || 5, 50) * 1000, query: match, spherical: true } }
    : { $match: match };

  const sortKey = Object.hasOwn(SORT_STAGES, params.sort) && (params.sort !== "nearest" || near) ? params.sort : near ? "nearest" : "rating";
  const page = Math.max(1, Math.trunc(Number(params.page)) || 1);
  const limit = Math.min(Number(params.limit) || PAGE_SIZE, 48);

  const [result] = await Restaurant.aggregate([
    first,
    { $addFields: { popularity } },
    { $facet: {
      items: [{ $sort: SORT_STAGES[sortKey] }, { $skip: (page - 1) * limit }, { $limit: limit }],
      total: [{ $count: "n" }],
    } },
  ]);
  const total = result.total[0]?.n ?? 0;
  return { items: await withCategories(result.items), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/**
 * Trending = engagement in the last 30 days, weighted towards the last 7:
 * new reviews (scaled by their rating), likes/helpful marks on them, wishlist saves and page views.
 */
export async function trendingRestaurants(limit = 6) {
  const now = Date.now();
  const since = new Date(now - 30 * DAY);
  const recency = { $cond: [{ $gte: ["$createdAt", new Date(now - 7 * DAY)] }, 2, 1] };
  const [reviews, saves, views] = await Promise.all([
    Review.aggregate([
      { $match: { status: "approved", createdAt: { $gte: since } } },
      { $group: { _id: "$restaurant", score: { $sum: { $multiply: [recency, { $add: [{ $multiply: ["$rating", 2] }, "$likeCount", "$helpfulCount"] }] } } } },
    ]),
    Wishlist.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: "$restaurant", score: { $sum: { $multiply: [recency, 3] } } } }]),
    ViewStat.aggregate([{ $match: { day: { $gte: localDateKey(since) } } }, { $group: { _id: "$restaurant", score: { $sum: { $multiply: ["$count", 0.2] } } } }]),
  ]);
  const scores = new Map();
  for (const row of [...reviews, ...saves, ...views]) scores.set(String(row._id), (scores.get(String(row._id)) || 0) + row.score);
  const ranked = [...scores].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  const docs = await Restaurant.find({ _id: { $in: ranked }, status: "approved" }).populate("categories", "name slug").lean();
  return docs.sort((a, b) => ranked.indexOf(String(a._id)) - ranked.indexOf(String(b._id))).slice(0, limit);
}

const approved = (filter, sort, limit) =>
  Restaurant.find({ status: "approved", ...filter }).sort(sort).limit(limit).populate("categories", "name slug").lean();

export const topRatedRestaurants = (limit = 6) => approved({ reviewCount: { $gt: 0 } }, { avgRating: -1, reviewCount: -1 }, limit);
export const mostReviewedRestaurants = (limit = 6) => approved({ reviewCount: { $gt: 0 } }, { reviewCount: -1, avgRating: -1 }, limit);
export const recentRestaurants = (limit = 6) => approved({}, { createdAt: -1 }, limit);
export const featuredRestaurants = (limit = 3) => approved({ featured: true }, { updatedAt: -1 }, limit);
export async function popularCafes(limit = 6) {
  const cafe = await Category.findOne({ slug: "cafe" }).lean();
  return cafe ? approved({ categories: cafe._id }, { reviewCount: -1, avgRating: -1 }, limit) : [];
}

/** Public restaurant page. Unapproved listings are visible only to their owner and admins. */
export async function getRestaurantBySlug(slug, viewer) {
  const restaurant = await Restaurant.findOne({ slug }).populate("categories", "name slug").lean();
  if (!restaurant) return null;
  const privileged = viewer && (viewer.role === "admin" || String(restaurant.owner) === viewer.id);
  return restaurant.status === "approved" || privileged ? restaurant : null;
}

export async function recordView(restaurantId) {
  await Promise.all([
    Restaurant.updateOne({ _id: restaurantId }, { $inc: { viewCount: 1 } }, { timestamps: false }),
    ViewStat.updateOne({ restaurant: restaurantId, day: localDateKey() }, { $inc: { count: 1 } }, { upsert: true }),
  ]);
}

/** The only way owner routes may load a restaurant: the ownership check is part of the query. */
export async function getOwnedRestaurant(id, ownerId) {
  const restaurant = mongoose.isValidObjectId(id) && (await Restaurant.findOne({ _id: id, owner: ownerId }));
  if (!restaurant) throw notFoundError("Restaurant");
  return restaurant;
}

export const listOwnerRestaurants = (ownerId) => Restaurant.find({ owner: ownerId }).sort({ createdAt: -1 }).lean();

async function toDocument({ latitude, longitude, ...data }) {
  const count = await Category.countDocuments({ _id: { $in: data.categories } });
  if (count !== new Set(data.categories).size) throw new AppError("Unknown category", 422);
  return { ...data, location: { type: "Point", coordinates: [longitude, latitude] } };
}

async function notifyAdmins(message) {
  const admins = await User.find({ role: "admin" }).select("_id").lean();
  await Promise.all(admins.map((a) => notify(a._id, message, "/admin/approvals")));
}

export async function createRestaurant(ownerId, data) {
  const doc = await toDocument(data);
  let slug = slugify(`${data.name} ${data.area}`);
  if (await Restaurant.exists({ slug })) slug = `${slug}-${Date.now().toString(36)}`;
  const restaurant = await Restaurant.create({ ...doc, slug, owner: ownerId });
  await notifyAdmins(`New listing awaiting approval: ${restaurant.name}`);
  return restaurant;
}

export async function updateRestaurant(id, ownerId, data) {
  const restaurant = await getOwnedRestaurant(id, ownerId);
  const before = [restaurant.name, restaurant.address, ...restaurant.location.coordinates].join("|");
  restaurant.set(await toDocument(data));
  const identityChanged = before !== [restaurant.name, restaurant.address, ...restaurant.location.coordinates].join("|");
  // Rejected listings are resubmitted; identity changes are re-reviewed. Suspension is never lifted by editing.
  const resubmit = restaurant.status === "rejected" || (restaurant.status === "approved" && identityChanged) || (restaurant.status === "pending" && restaurant.adminNote);
  if (resubmit) {
    restaurant.status = "pending";
    restaurant.adminNote = "";
    await notifyAdmins(`Listing resubmitted for approval: ${restaurant.name}`);
  }
  await restaurant.save();
  return restaurant;
}

export async function deleteRestaurant(id, ownerId) {
  const restaurant = await getOwnedRestaurant(id, ownerId);
  // Owners must not be able to erase reviews by deleting and re-listing.
  if (await Review.exists({ restaurant: restaurant._id })) throw new AppError("A listing with customer reviews cannot be deleted. Ask an admin to suspend it instead.", 409);
  const foods = await Food.distinct("_id", { restaurant: restaurant._id });
  await Promise.all([
    Food.deleteMany({ restaurant: restaurant._id }),
    Wishlist.deleteMany({ restaurant: restaurant._id }),
    ViewStat.deleteMany({ restaurant: restaurant._id }),
    VisitVerification.deleteMany({ restaurant: restaurant._id }),
    restaurant.deleteOne(),
  ]);
  await recalculateFoods(foods);
}
