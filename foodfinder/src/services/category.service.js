import { Category, Restaurant } from "@/models";
import { plain } from "@/utils";

export const listCategories = async () => plain(await Category.find().sort({ name: 1 }).lean());

export async function popularCategories(limit = 6) {
  const rows = await Restaurant.aggregate([
    { $match: { status: "approved" } },
    { $unwind: "$categories" },
    { $group: { _id: "$categories", score: { $sum: { $add: ["$reviewCount", 1] } } } },
    { $sort: { score: -1 } },
    { $limit: limit },
  ]);
  const categories = await listCategories();
  return rows.map((row) => categories.find((c) => c._id === String(row._id))).filter(Boolean);
}

export const categoryOptions = async () => (await listCategories()).map((c) => ({ value: c._id, label: c.name }));
