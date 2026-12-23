import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  owner: { type: ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true, maxlength: 2000 },
  logo: String,
  coverImage: String,
  gallery: [String],
  categories: [{ type: ObjectId, ref: "Category" }],
  address: { type: String, required: true },
  city: { type: String, required: true },
  area: { type: String, required: true },
  location: {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  phone: String,
  altPhone: { type: String, default: "" },
  email: String,
  ownerFullName: { type: String, default: "" },
  verifiedPhone: { type: String, default: "" },
  phoneVerified: { type: Boolean, default: false },
  placement: { type: String, enum: ["near_university", "in_city"], default: "in_city", index: true },
  nearbyUniversity: { type: String, default: "", maxlength: 120 },
  restaurantType: { type: String, default: "", maxlength: 80 },
  popularDishes: { type: String, default: "", maxlength: 500 },
  facilities: [String],
  diningOptions: [String],
  socialLinks: {
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    other: { type: String, default: "" },
  },
  documents: [String],
  additionalInfo: { type: String, default: "", maxlength: 1000 },
  openingTime: { type: String, required: true },
  closingTime: { type: String, required: true },
  closedDay: { type: Number, min: -1, max: 6, default: -1 },
  priceRange: { type: Number, min: 1, max: 3, required: true },
  status: { type: String, enum: ["pending", "approved", "rejected", "suspended"], default: "pending" },
  adminNote: { type: String, default: "" },
  featured: { type: Boolean, default: false },
  // Derived from approved reviews and wishlists; only services write these.
  avgRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  ratingCounts: { type: [Number], default: [0, 0, 0, 0, 0] },
  wishlistCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
}, { timestamps: true });

schema.index({ location: "2dsphere" });
schema.index({ status: 1, avgRating: -1, reviewCount: -1 });
schema.index({ status: 1, createdAt: -1 });
schema.index({ status: 1, categories: 1 });

export default mongoose.models.Restaurant || mongoose.model("Restaurant", schema);
