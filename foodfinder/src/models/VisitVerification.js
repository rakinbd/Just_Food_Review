import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  user: { type: ObjectId, ref: "User", required: true },
  restaurant: { type: ObjectId, ref: "Restaurant", required: true },
  day: { type: String, required: true },
  distanceMeters: Number,
  review: { type: ObjectId, ref: "Review", default: null },
}, { timestamps: true });
schema.index({ user: 1, restaurant: 1, day: 1 }, { unique: true });

export default mongoose.models.VisitVerification || mongoose.model("VisitVerification", schema);
