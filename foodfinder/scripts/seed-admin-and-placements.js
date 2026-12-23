import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/mongodb.js";
import { User, Restaurant } from "../src/models/index.js";

async function run() {
  await connectDB();

  // 1. Ensure admin account exists with bcrypt-hashed password
  const passwordHash = await bcrypt.hash("adminrakin1436618", 12);
  const existing = await User.findOne({ $or: [{ username: "admin" }, { email: "admin@justfoodreview.local" }] });
  if (existing) {
    existing.username = "admin";
    existing.role = "admin";
    existing.passwordHash = passwordHash;
    existing.suspended = false;
    await existing.save();
    console.log("Updated admin account: username=admin");
  } else {
    await User.create({
      name: "Administrator",
      username: "admin",
      email: "admin@justfoodreview.local",
      passwordHash,
      role: "admin",
    });
    console.log("Created admin account: username=admin");
  }

  // 2. Set placement categories for seeded Jessore restaurants
  const nearUni = [
    "mamas-kitchen-jessore",
    "tea-time-jessore",
    "the-food-court-jessore",
  ];
  const inCity = [
    "alif-restaurant-jessore",
    "pizza-house-jessore",
    "tasty-bites-jessore",
  ];

  await Restaurant.updateMany(
    { slug: { $in: nearUni } },
    {
      $set: {
        placement: "near_university",
        nearbyUniversity: "Jashore University of Science and Technology (JUST)",
        facilities: ["Seating", "Takeaway", "Student Friendly"],
      },
    }
  );
  await Restaurant.updateMany(
    { slug: { $in: inCity } },
    {
      $set: {
        placement: "in_city",
        nearbyUniversity: "",
        facilities: ["AC Dining", "Family Seating", "Takeaway"],
      },
    }
  );

  console.log("Updated placement (near_university / in_city) on Jessore restaurants.");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
