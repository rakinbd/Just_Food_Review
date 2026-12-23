import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  slug: { type: String, required: true, unique: true },
  image: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.models.Category || mongoose.model("Category", schema);
