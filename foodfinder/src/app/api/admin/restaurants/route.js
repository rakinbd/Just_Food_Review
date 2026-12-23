import { z } from "zod";
import { Restaurant, Category } from "@/models";
import { route } from "@/lib/api";
import { slugify } from "@/utils";

const adminCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(2000),
  placement: z.enum(["near_university", "in_city"]).default("in_city"),
  nearbyUniversity: z.string().trim().max(120).default(""),
  address: z.string().trim().min(3).max(200),
  city: z.string().trim().default("Jessore"),
  area: z.string().trim().default("Jessore"),
  phone: z.string().trim().default(""),
  email: z.string().trim().default(""),
  openingTime: z.string().default("10:00"),
  closingTime: z.string().default("22:00"),
  priceRange: z.coerce.number().int().min(1).max(3).default(2),
  coverImage: z.string().max(500).default(""),
  gallery: z.array(z.string().max(500)).max(12).default([]),
  facilities: z.array(z.string().trim().max(60)).default([]),
  categories: z.array(z.string()).default([]),
  additionalInfo: z.string().trim().max(1000).default(""),
  socialLinks: z.object({
    facebook: z.string().trim().max(300).default(""),
    instagram: z.string().trim().max(300).default(""),
    other: z.string().trim().max(300).default(""),
  }).default({ facebook: "", instagram: "", other: "" }),
});

export const POST = route({ roles: ["admin"], schema: adminCreateSchema }, async ({ user, body }) => {
  let catIds = body.categories;
  if (!catIds.length) {
    const first = await Category.findOne().select("_id").lean();
    if (first) catIds = [String(first._id)];
  }
  const slug = `${slugify(body.name) || "restaurant"}-${Date.now().toString(36)}`;
  const restaurant = await Restaurant.create({
    ...body,
    owner: user.id,
    slug,
    categories: catIds,
    location: { type: "Point", coordinates: [89.2167, 23.1667] },
    status: "approved",
  });
  return { restaurant };
});
