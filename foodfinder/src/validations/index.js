import { z } from "zod";
import { REPORT_REASONS } from "@/constants";

const text = (min, max) => z.string().trim().min(min).max(max);
const optionalText = (max) => z.string().trim().max(max).default("");
const id = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const image = z.string().max(500).refine((url) => {
  if (!url) return true;
  if (/^\/api\/files\/[a-f0-9-]+\.(jpg|png|webp)$/.test(url)) return true;
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  return Boolean(cloud) && url.startsWith(`https://res.cloudinary.com/${cloud}/image/upload/`);
}, "Images must be uploaded through this site").default("");
const images = (max) => z.array(image).max(max).default([]);
const rating = z.coerce.number().int().min(1).max(5);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM");
const email = z.string().trim().toLowerCase().pipe(z.email());
const password = z.string().min(1, "Enter a password").max(72);

export const registerSchema = z.object({
  name: text(2, 60).optional(),
  username: z.string().trim().toLowerCase().min(2, "Username must be at least 2 characters").max(40).regex(/^[a-z0-9._-]+$/, "Use letters, numbers, dots, underscores, or hyphens"),
  email: email.optional(),
  password,
  role: z.enum(["reviewer", "owner"]), // admin can never be chosen here
});
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your username or email").max(100).optional(),
  email: email.optional(),
  password: z.string().min(1).max(72),
  role: z.enum(["reviewer", "owner"]),
}).refine((d) => Boolean(d.identifier || d.email), { message: "Username or email is required" });
export const otpRequestSchema = z.object({ email });
export const otpVerifySchema = z.object({
  email,
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP code"),
});
export const reviewCommentSchema = z.object({
  body: text(1, 1000),
  anonymous: z.boolean().default(false),
});
export const profileSchema = z.object({
  name: text(2, 60), bio: optionalText(300), avatar: image,
  businessName: optionalText(80), businessPhone: optionalText(30), businessAddress: optionalText(200),
});
export const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
export const restaurantSchema = z.object({
  name: text(2, 80), description: text(20, 2000),
  logo: image, coverImage: image, gallery: images(12),
  categories: z.array(id).min(1, "Choose at least one category").max(6),
  address: text(5, 200), city: text(2, 60), area: text(2, 60),
  latitude: z.coerce.number().min(-90).max(90), longitude: z.coerce.number().min(-180).max(180),
  phone: z.string().trim().regex(/^\+?[\d\s-]{6,20}$/, "Enter a valid phone number"), email,
  openingTime: time, closingTime: time,
  closedDay: z.coerce.number().int().min(-1).max(6),
  priceRange: z.coerce.number().int().min(1).max(3),
});
export const foodSchema = z.object({
  restaurant: id, category: id, name: text(2, 80), description: optionalText(500),
  image, price: z.coerce.number().min(0).max(1_000_000), available: z.boolean().default(true),
});
export const reviewSchema = z.object({
  restaurant: id,
  rating,
  title: z.string().trim().max(120).default(""),
  body: text(1, 3000),
  tags: z.array(z.string().trim().max(40)).max(6).default([]),
  anonymous: z.boolean().default(false),
  images: images(5),
  foodsOrdered: z.array(id).max(20).default([]),
  foodRatings: z.array(z.object({ food: id, rating })).max(20).default([]),
});
export const replySchema = z.object({ text: text(2, 1500) });
export const reactionSchema = z.object({ type: z.enum(["like", "helpful"]) });
export const reportSchema = z.object({ review: id, reason: z.enum(REPORT_REASONS), description: optionalText(500) });
export const wishlistSchema = z.object({ restaurant: id });
export const checkInSchema = z.object({ token: z.string().max(1000), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180) });
export const categorySchema = z.object({ name: text(2, 40), image });
export const contactSchema = z.object({ name: text(2, 60), email, message: text(10, 2000) });
export const settingsSchema = z.object({
  registrationOpen: z.boolean(), checkInRadius: z.coerce.number().int().min(30).max(1000),
  contactEmail: z.union([z.literal(""), email]),
});
export const moderationSchema = z.object({
  action: z.enum(["approve", "reject", "suspend", "request_changes", "feature", "unfeature", "unsuspend", "remove", "restore", "investigate", "dismiss", "uphold"]),
  note: optionalText(500),
});
