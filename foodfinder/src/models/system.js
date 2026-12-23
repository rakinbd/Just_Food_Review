import mongoose from "mongoose";

const { ObjectId } = mongoose.Schema.Types;
const model = (name, schema) => mongoose.models[name] || mongoose.model(name, schema);

const rateLimit = new mongoose.Schema({ key: { type: String, unique: true }, count: Number, expiresAt: { type: Date, expires: 0 } });

const viewStat = new mongoose.Schema({ restaurant: { type: ObjectId, ref: "Restaurant" }, day: String, count: Number });
viewStat.index({ restaurant: 1, day: 1 }, { unique: true });

const moderationLog = new mongoose.Schema({
  admin: { type: ObjectId, ref: "User" }, action: String, targetType: String, targetId: ObjectId, note: String,
}, { timestamps: true });

const setting = new mongoose.Schema({
  key: { type: String, unique: true, default: "platform" },
  registrationOpen: { type: Boolean, default: true },
  checkInRadius: { type: Number, default: 150 },
  contactEmail: { type: String, default: "" },
});

const contactMessage = new mongoose.Schema({ name: String, email: String, message: String }, { timestamps: true });

export const RateLimit = model("RateLimit", rateLimit);
export const ViewStat = model("ViewStat", viewStat);
export const ModerationLog = model("ModerationLog", moderationLog);
export const Setting = model("Setting", setting);
export const ContactMessage = model("ContactMessage", contactMessage);
