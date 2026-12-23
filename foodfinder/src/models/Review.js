import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  restaurant: { type: ObjectId, ref: "Restaurant", required: true },
  user: { type: ObjectId, ref: "User", required: true },
  visitNumber: { type: Number, default: 1 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, trim: true, maxlength: 120, default: "" },
  body: { type: String, required: true, trim: true, maxlength: 3000 },
  tags: [String],
  anonymous: { type: Boolean, default: false },
  images: [String],
  foodRatings: [{ _id: false, food: { type: ObjectId, ref: "Food" }, rating: { type: Number, min: 1, max: 5 } }],
  foodsOrdered: [{ type: ObjectId, ref: "Food" }],
  verified: { type: Boolean, default: false },
  status: { type: String, enum: ["approved", "removed"], default: "approved" },
  likes: [{ type: ObjectId, ref: "User" }],
  helpful: [{ type: ObjectId, ref: "User" }],
  likeCount: { type: Number, default: 0 },
  helpfulCount: { type: Number, default: 0 },
  reply: { type: { text: { type: String, maxlength: 1500 }, createdAt: Date, updatedAt: Date }, default: null },
}, { timestamps: true });

schema.index({ user: 1, restaurant: 1, visitNumber: 1 }, { unique: true });
schema.index({ restaurant: 1, status: 1, createdAt: -1 });
schema.index({ status: 1, helpfulCount: -1 });

export default mongoose.models.Review || mongoose.model("Review", schema);
