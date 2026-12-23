import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  username: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["reviewer", "owner", "admin"], default: "reviewer", index: true },
  avatar: { type: String, default: "" },
  bio: { type: String, default: "", maxlength: 300 },
  business: { name: String, phone: String, address: String },
  sharedLocation: {
    address: { type: String, default: "" },
    lat: Number,
    lng: Number,
    updatedAt: Date,
  },
  suspended: { type: Boolean, default: false },
  sessionVersion: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", schema);
