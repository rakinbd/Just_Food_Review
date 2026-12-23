// The only way to create an admin. Reads ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD.
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

const { MONGODB_URI, ADMIN_NAME = "Admin", ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env.local");
  process.exit(1);
}
await mongoose.connect(MONGODB_URI);
if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) {
  console.log("An account with that email already exists. Nothing changed.");
} else {
  await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, role: "admin", passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12) });
  console.log(`Admin created: ${ADMIN_EMAIL}`);
}
await mongoose.disconnect();
