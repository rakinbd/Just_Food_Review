import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  user: { type: ObjectId, ref: "User", required: true },
  restaurant: { type: ObjectId, ref: "Restaurant", required: true, index: true },
}, { timestamps: true });
schema.index({ user: 1, restaurant: 1 }, { unique: true });

export default mongoose.models.Wishlist || mongoose.model("Wishlist", schema);
