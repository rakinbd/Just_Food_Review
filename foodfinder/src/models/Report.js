import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  reporter: { type: ObjectId, ref: "User", required: true },
  review: { type: ObjectId, ref: "Review", required: true },
  reason: { type: String, required: true },
  description: { type: String, default: "", maxlength: 500 },
  status: { type: String, enum: ["open", "investigating", "dismissed", "actioned"], default: "open", index: true },
}, { timestamps: true });
schema.index({ reporter: 1, review: 1 }, { unique: true });

export default mongoose.models.Report || mongoose.model("Report", schema);
