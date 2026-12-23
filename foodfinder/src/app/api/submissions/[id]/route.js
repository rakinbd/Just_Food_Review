import { z } from "zod";
import { Restaurant } from "@/models";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(10).max(2000).optional(),
  placement: z.enum(["near_university", "in_city"]).optional(),
  nearbyUniversity: z.string().trim().max(120).optional(),
  address: z.string().trim().min(4).max(200).optional(),
  city: z.string().trim().max(60).optional(),
  area: z.string().trim().max(60).optional(),
  phone: z.string().trim().max(25).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  openingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  closingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  priceRange: z.coerce.number().int().min(1).max(3).optional(),
  coverImage: z.string().max(500).optional(),
  popularDishes: z.string().trim().max(500).optional(),
  additionalInfo: z.string().trim().max(1000).optional(),
});

export const PUT = route({ roles: ["reviewer", "owner", "admin"], schema: updateSchema }, async ({ user, params, body }) => {
  const restaurant = await Restaurant.findById(params.id);
  if (!restaurant) throw new AppError("Submission not found", 404);
  if (user.role !== "admin" && String(restaurant.owner) !== user.id) {
    throw new AppError("You can only edit your own submissions", 403);
  }

  Object.assign(restaurant, body);
  if (user.role !== "admin") {
    restaurant.status = "pending";
    restaurant.adminNote = "";
  }
  await restaurant.save();
  return { submission: restaurant };
});
