import mongoose from "mongoose";

const schema = new mongoose.Schema({
  phone: { type: String, required: true, trim: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  used: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
}, { timestamps: true });

schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.PhoneOtp || mongoose.model("PhoneOtp", schema);
