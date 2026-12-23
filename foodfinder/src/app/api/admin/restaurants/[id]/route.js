import { z } from "zod";
import { Restaurant } from "@/models";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { moderationSchema } from "@/validations";
import { moderateRestaurant } from "@/services/admin.service";

const editSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(5).max(2000).optional(),
  placement: z.enum(["near_university", "in_city"]).optional(),
  nearbyUniversity: z.string().trim().max(120).optional(),
  address: z.string().trim().min(3).max(200).optional(),
  city: z.string().trim().max(60).optional(),
  area: z.string().trim().max(60).optional(),
  phone: z.string().trim().max(25).optional(),
  email: z.string().trim().max(120).optional(),
  openingTime: z.string().max(10).optional(),
  closingTime: z.string().max(10).optional(),
  priceRange: z.coerce.number().int().min(1).max(3).optional(),
  coverImage: z.string().max(500).optional(),
  facilities: z.array(z.string().trim().max(60)).optional(),
  additionalInfo: z.string().trim().max(1000).optional(),
  status: z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
});

export const PUT = route({ roles: ["admin"], schema: moderationSchema }, ({ user, params, body }) =>
  moderateRestaurant(user.id, params.id, body)
);

export const PATCH = route({ roles: ["admin"], schema: editSchema }, async ({ params, body }) => {
  const restaurant = await Restaurant.findByIdAndUpdate(params.id, { $set: body }, { new: true });
  if (!restaurant) throw new AppError("Restaurant not found", 404);
  return { restaurant };
});

export const DELETE = route({ roles: ["admin"] }, async ({ params }) => {
  const deleted = await Restaurant.findByIdAndDelete(params.id);
  if (!deleted) throw new AppError("Restaurant not found", 404);
  return { ok: true, id: params.id };
});
