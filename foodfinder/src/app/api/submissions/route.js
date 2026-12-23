import { cookies } from "next/headers";
import { z } from "zod";
import { Restaurant, Category } from "@/models";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { verifyToken } from "@/lib/session";
import { slugify } from "@/utils";

const submissionSchema = z.object({
  ownerFullName: z.string().trim().min(2).max(80).default(""),
  name: z.string().trim().min(2, "Restaurant name is required").max(80),
  description: z.string().trim().min(10, "Please provide a short description").max(2000),
  placement: z.enum(["near_university", "in_city"]).default("in_city"),
  restaurantType: z.string().trim().max(80).default(""),
  nearbyUniversity: z.string().trim().max(120).default(""),
  address: z.string().trim().min(4, "Full address is required").max(200),
  city: z.string().trim().min(2).max(60).default("Jessore"),
  area: z.string().trim().min(2).max(60).default("Jessore"),
  latitude: z.coerce.number().min(-90).max(90).default(23.1667),
  longitude: z.coerce.number().min(-180).max(180).default(89.2167),
  phone: z.string().trim().min(6).max(25),
  altPhone: z.string().trim().max(25).default(""),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  openingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default("10:00"),
  closingTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).default("22:00"),
  priceRange: z.coerce.number().int().min(1).max(3).default(2),
  logo: z.string().max(500).default(""),
  coverImage: z.string().max(500).default(""),
  gallery: z.array(z.string().max(500)).max(12).default([]),
  documents: z.array(z.string().max(500)).max(6).default([]),
  categories: z.array(z.string()).max(6).default([]),
  popularDishes: z.string().trim().max(500).default(""),
  facilities: z.array(z.string().trim().max(60)).max(12).default([]),
  diningOptions: z.array(z.string().trim().max(60)).max(8).default([]),
  socialLinks: z.object({
    facebook: z.string().trim().max(300).default(""),
    instagram: z.string().trim().max(300).default(""),
    other: z.string().trim().max(300).default(""),
  }).default({ facebook: "", instagram: "", other: "" }),
  additionalInfo: z.string().trim().max(1000).default(""),
});

export const GET = route({ roles: ["reviewer", "owner", "admin"] }, async ({ user }) => {
  const items = await Restaurant.find({ owner: user.id })
    .populate("categories", "name slug")
    .sort({ createdAt: -1 })
    .lean();
  return { submissions: items };
});

export const POST = route({ roles: ["reviewer", "owner", "admin"], schema: submissionSchema }, async ({ user, body }) => {
  const phoneToken = (await cookies()).get("jfr_phone_verified")?.value;
  const verified = await verifyToken(phoneToken, "phone-verified");
  if (!verified || verified.sub !== String(user.id)) {
    throw new AppError("Please verify your phone number with OTP before submitting.", 403);
  }

  let catIds = body.categories;
  if (!catIds.length) {
    const firstCat = await Category.findOne().select("_id").lean();
    if (firstCat) catIds = [String(firstCat._id)];
  }

  const baseSlug = slugify(body.name) || "restaurant";
  const slug = `${baseSlug}-${Date.now().toString(36)}`;

  const created = await Restaurant.create({
    owner: user.id,
    ownerFullName: body.ownerFullName || user.name,
    name: body.name,
    slug,
    description: body.description,
    placement: body.placement,
    restaurantType: body.restaurantType,
    nearbyUniversity: body.nearbyUniversity,
    address: body.address,
    city: body.city,
    area: body.area,
    location: { type: "Point", coordinates: [body.longitude, body.latitude] },
    phone: verified.phone || body.phone,
    verifiedPhone: verified.phone || body.phone,
    phoneVerified: true,
    altPhone: body.altPhone,
    email: body.email,
    openingTime: body.openingTime,
    closingTime: body.closingTime,
    priceRange: body.priceRange,
    logo: body.logo,
    coverImage: body.coverImage || body.gallery[0] || "",
    gallery: body.gallery,
    documents: body.documents,
    categories: catIds,
    popularDishes: body.popularDishes,
    facilities: body.facilities,
    diningOptions: body.diningOptions,
    socialLinks: body.socialLinks,
    additionalInfo: body.additionalInfo,
    status: "pending",
    adminNote: "",
  });

  return {
    message: "Your restaurant information has been submitted successfully. Our administration team will review your application and notify you about the approval status.",
    submission: created,
  };
});
