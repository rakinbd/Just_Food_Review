import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant, User, Wishlist, Review } from "../src/models/index.js";

const COVER_MAP = [
  ["alif-restaurant-jessore", "/images/restaurants/alif-restaurant.jpg"],
  ["pizza-house-jessore", "/images/restaurants/pizza-house.jpg"],
  ["the-food-court-jessore", "/images/restaurants/the-food-court.jpg"],
  ["tasty-bites-jessore", "/images/restaurants/tasty-bites.jpg"],
  ["mamas-kitchen-jessore", "/images/restaurants/mamas-kitchen.jpg"],
  ["tea-time-jessore", "/images/restaurants/tea-time.jpg"],
];

async function run() {
  await connectDB();

  for (const [slug, coverImage] of COVER_MAP) {
    const res = await Restaurant.findOneAndUpdate(
      { slug },
      { $set: { coverImage } },
      { new: true }
    );
    console.log(res ? `Updated coverImage: ${res.name} -> ${coverImage}` : `Not found: ${slug}`);
  }

  // Add 2 tasteful wishlist items for the demo reviewer so the filled Wishlist view can be previewed
  const reviewer = await User.findOne({ email: "reviewer@justfoodreview.local" });
  if (reviewer) {
    for (const slug of ["alif-restaurant-jessore", "pizza-house-jessore"]) {
      const rest = await Restaurant.findOne({ slug });
      if (rest) {
        await Wishlist.updateOne(
          { user: reviewer._id, restaurant: rest._id },
          { $setOnInsert: { user: reviewer._id, restaurant: rest._id } },
          { upsert: true }
        );
        const count = await Wishlist.countDocuments({ restaurant: rest._id });
        await Restaurant.findByIdAndUpdate(rest._id, { $set: { wishlistCount: count } });
      }
    }
    console.log("Seeded 2 wishlist items for demo reviewer (tanvir).");
  }

  console.log("Final DB counts:", {
    restaurants: await Restaurant.countDocuments(),
    reviews: await Review.countDocuments(),
    wishlists: await Wishlist.countDocuments(),
  });
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
