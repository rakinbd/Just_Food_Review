export const slugify = (text) =>
  String(text).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "item";
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const formatDate = (date) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(new Date(date));
export const formatPrice = (value) => `৳${Number(value).toLocaleString("en-US")}`;
/** Plain JSON copy of Mongoose results, safe to hand to client components. */
export const plain = (value) => JSON.parse(JSON.stringify(value));
