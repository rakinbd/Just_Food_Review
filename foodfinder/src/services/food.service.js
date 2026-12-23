import { Food, Category, Restaurant, Review } from "@/models";
import { AppError, notFoundError } from "@/lib/errors";
import { getOwnedRestaurant } from "./restaurant.service";

export const listMenu = (restaurantId) => Food.find({ restaurant: restaurantId }).populate("category", "name").sort({ name: 1 }).lean();

export async function topRatedFoods(limit = 8, categorySlug) {
  const approvedIds = await Restaurant.distinct("_id", { status: "approved" });
  const filter = { restaurant: { $in: approvedIds }, reviewCount: { $gt: 0 } };
  if (categorySlug) filter.category = (await Category.findOne({ slug: categorySlug }).lean())?._id ?? null;
  return Food.find(filter).sort({ avgRating: -1, reviewCount: -1 }).limit(limit).populate("restaurant", "name slug").lean();
}

export async function createFood(ownerId, { restaurant, ...data }) {
  await getOwnedRestaurant(restaurant, ownerId);
  if (!(await Category.exists({ _id: data.category }))) throw new AppError("Unknown category", 422);
  return Food.create({ ...data, restaurant });
}

async function getOwnedFood(foodId, ownerId) {
  const food = await Food.findById(foodId);
  if (!food) throw notFoundError("Menu item");
  await getOwnedRestaurant(food.restaurant, ownerId);
  return food;
}

export async function updateFood(foodId, ownerId, { restaurant, ...data }) {
  const food = await getOwnedFood(foodId, ownerId);
  if (!(await Category.exists({ _id: data.category }))) throw new AppError("Unknown category", 422);
  food.set(data); // the restaurant cannot be changed
  await food.save();
  return food;
}

export async function deleteFood(foodId, ownerId) {
  const food = await getOwnedFood(foodId, ownerId);
  // Keeps customer ratings intact: rated dishes can only be marked unavailable.
  if (await Review.exists({ "foodRatings.food": food._id })) throw new AppError("This dish has customer ratings. Mark it unavailable instead.", 409);
  await food.deleteOne();
}
