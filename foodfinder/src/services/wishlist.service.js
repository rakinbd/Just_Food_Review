import { Wishlist, Restaurant } from "@/models";
import { notFoundError } from "@/lib/errors";

const syncCount = async (restaurantId) =>
  Restaurant.updateOne({ _id: restaurantId }, { wishlistCount: await Wishlist.countDocuments({ restaurant: restaurantId }) }, { timestamps: false });

export async function toggleWishlist(userId, restaurantId) {
  const removed = await Wishlist.findOneAndDelete({ user: userId, restaurant: restaurantId });
  if (!removed) {
    if (!(await Restaurant.exists({ _id: restaurantId, status: "approved" }))) throw notFoundError("Restaurant");
    await Wishlist.updateOne({ user: userId, restaurant: restaurantId }, {}, { upsert: true });
  }
  await syncCount(restaurantId);
  return { saved: !removed };
}

export async function listWishlist(userId) {
  const rows = await Wishlist.find({ user: userId }).sort({ createdAt: -1 })
    .populate({ path: "restaurant", match: { status: "approved" }, populate: { path: "categories", select: "name" } }).lean();
  return rows.map((r) => r.restaurant).filter(Boolean);
}

export const isSaved = (userId, restaurantId) => Wishlist.exists({ user: userId, restaurant: restaurantId });
