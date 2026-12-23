import QRCode from "qrcode";
import { Restaurant, VisitVerification, Setting } from "@/models";
import { signToken, verifyToken } from "@/lib/session";
import { AppError, notFoundError } from "@/lib/errors";
import { localDateKey } from "@/utils/hours";
import { getOwnedRestaurant } from "./restaurant.service";

export const QR_LIFETIME_SECONDS = 120;

/** Short-lived code shown on the restaurant's screen, so a photographed QR soon stops working. */
export async function createCheckInCode(restaurantId, ownerId) {
  const restaurant = await getOwnedRestaurant(restaurantId, ownerId);
  if (restaurant.status !== "approved") throw new AppError("Check-in is available once the listing is approved", 409);
  const token = await signToken({ r: String(restaurant._id) }, "checkin", `${QR_LIFETIME_SECONDS}s`);
  const url = `${process.env.APP_URL || "http://localhost:3000"}/check-in?token=${token}`;
  return { url, svg: await QRCode.toString(url, { type: "svg", margin: 1 }), expiresIn: QR_LIFETIME_SECONDS };
}

export function distanceMeters([lng1, lat1], [lng2, lat2]) {
  const rad = (d) => (d * Math.PI) / 180;
  const h = Math.sin(rad(lat2 - lat1) / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return Math.round(12742000 * Math.asin(Math.sqrt(h)));
}

/** Needs both a live QR token and a device location near the restaurant. */
export async function checkIn(userId, { token, latitude, longitude }) {
  const payload = await verifyToken(token, "checkin");
  if (!payload) throw new AppError("This QR code has expired. Scan the current one.", 410);
  const restaurant = await Restaurant.findOne({ _id: payload.r, status: "approved" }).lean();
  if (!restaurant) throw notFoundError("Restaurant");

  const distance = distanceMeters([longitude, latitude], restaurant.location.coordinates);
  const radius = (await Setting.findOne().lean())?.checkInRadius ?? 150;
  if (distance > radius) throw new AppError(`You appear to be ${distance} m away. Check in at the restaurant.`, 403);

  try {
    await VisitVerification.create({ user: userId, restaurant: restaurant._id, day: localDateKey(), distanceMeters: distance });
  } catch (error) {
    if (error.code === 11000) throw new AppError("You have already checked in here today", 409);
    throw error;
  }
  return { slug: restaurant.slug, name: restaurant.name };
}
