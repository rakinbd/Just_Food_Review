import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const schema = new mongoose.Schema({
  user: { type: ObjectId, ref: "User", required: true },
  message: { type: String, required: true },
  link: { type: String, default: "" },
  key: String, // de-duplicates repeatable events such as like/unlike
  read: { type: Boolean, default: false },
}, { timestamps: true });
schema.index({ user: 1, read: 1, createdAt: -1 });
schema.index({ user: 1, key: 1 }, { unique: true, partialFilterExpression: { key: { $type: "string" } } });

export default mongoose.models.Notification || mongoose.model("Notification", schema);
