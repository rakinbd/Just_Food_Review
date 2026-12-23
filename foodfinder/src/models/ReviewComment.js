import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  review: { type: ObjectId, ref: "Review", required: true, index: true },
  user: { type: ObjectId, ref: "User", required: true },
  body: { type: String, required: true, trim: true, maxlength: 1000 },
  anonymous: { type: Boolean, default: false },
  status: { type: String, enum: ["approved", "removed"], default: "approved" },
}, { timestamps: true });

schema.index({ review: 1, status: 1, createdAt: 1 });

export default mongoose.models.ReviewComment || mongoose.model("ReviewComment", schema);
