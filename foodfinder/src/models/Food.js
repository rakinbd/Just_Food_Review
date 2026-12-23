import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  restaurant: { type: ObjectId, ref: "Restaurant", required: true, index: true },
  category: { type: ObjectId, ref: "Category", required: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, default: "", maxlength: 500 },
  image: String,
  price: { type: Number, required: true, min: 0 },
  available: { type: Boolean, default: true },
  avgRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

schema.index({ avgRating: -1, reviewCount: -1 });

export default mongoose.models.Food || mongoose.model("Food", schema);
