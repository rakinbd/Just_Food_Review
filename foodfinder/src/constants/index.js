export const ROLES = { REVIEWER: "reviewer", OWNER: "owner", ADMIN: "admin" };
export const SESSION_COOKIE = "ff_session";
export const RESTAURANT_STATUS = ["pending", "approved", "rejected", "suspended"];
export const PRICE_RANGES = [
  { value: 1, label: "Cheap", symbol: "৳" },
  { value: 2, label: "Moderate", symbol: "৳৳" },
  { value: 3, label: "Expensive", symbol: "৳৳৳" },
];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const REPORT_REASONS = ["Fake review", "Spam", "Offensive content", "Inappropriate photos", "Irrelevant review"];
export const PAGE_SIZE = 12;
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const VERIFIED_VISIT_DAYS = 30;
export const DEFAULT_CATEGORIES = ["Burger", "Pizza", "Biriyani", "Chinese", "Thai", "Indian", "Bangladeshi", "Fast Food", "Cafe", "Desserts", "BBQ", "Seafood", "Drinks", "Street Food"];
export const SORTS = [
  { value: "rating", label: "Highest rated" },
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];
