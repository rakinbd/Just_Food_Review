import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/mongodb.js";
import { User, Category, Restaurant, Review } from "../src/models/index.js";

const CATEGORIES = [
  { name: "Biryani", slug: "biryani" },
  { name: "Fast Food", slug: "fast-food" },
  { name: "Cafe", slug: "cafe" },
  { name: "Pizza", slug: "pizza" },
  { name: "Bengali", slug: "bengali" },
  { name: "Street Food", slug: "street-food" },
];

const JESSORE_RESTAURANTS = [
  {
    name: "Alif Restaurant",
    slug: "alif-restaurant-jessore",
    description: "One of the most popular family dining spots in Jessore, known for flavorful biryani, kacchi, grilled chicken, and authentic Bengali dishes.",
    address: "Doratana Road, Jessore",
    city: "Jessore",
    area: "Doratana",
    phone: "+880 1711-000101",
    email: "alif@justfoodreview.local",
    openingTime: "10:00",
    closingTime: "23:00",
    priceRange: 2,
    categories: ["biryani", "bengali"],
    featured: true,
    avgRating: 4.5,
    reviewCount: 2,
    ratingCounts: [0, 0, 0, 1, 1],
    coordinates: [89.2167, 23.1667],
    reviews: [
      { rating: 5, title: "Best Biryani in Jessore!", body: "The chicken biryani and mutton kacchi were fresh, aromatic, and well-portioned. Friendly staff and cozy family seating." },
      { rating: 4, title: "Great taste and fair price", body: "Really good food quality near Doratana. Slightly busy in the evening but definitely worth the wait." },
    ],
  },
  {
    name: "Pizza House",
    slug: "pizza-house-jessore",
    description: "A favorite hangout spot for students and families in Jessore serving cheesy stone-baked pizzas, pastas, burgers, and cold shakes.",
    address: "Rail Road, Jessore",
    city: "Jessore",
    area: "Rail Road",
    phone: "+880 1711-000102",
    email: "pizzahouse@justfoodreview.local",
    openingTime: "11:00",
    closingTime: "22:30",
    priceRange: 2,
    categories: ["pizza", "fast-food"],
    featured: true,
    avgRating: 4.6,
    reviewCount: 2,
    ratingCounts: [0, 0, 0, 1, 1],
    coordinates: [89.2121, 23.1632],
    reviews: [
      { rating: 5, title: "Amazing crust and cheese pull", body: "Ordered the BBQ chicken pizza and Alfredo pasta. Both tasted awesome and came out piping hot." },
      { rating: 4, title: "Nice vibe for friends", body: "Clean interior, quick service, and decent prices for students." },
    ],
  },
  {
    name: "The Food Court",
    slug: "the-food-court-jessore",
    description: "A lively modern food court in Jessore offering a wide variety of burgers, shawarma, fried chicken, chowmein, and refreshing drinks.",
    address: "Palbari Mor, Jessore",
    city: "Jessore",
    area: "Palbari",
    phone: "+880 1711-000103",
    email: "foodcourt@justfoodreview.local",
    openingTime: "11:30",
    closingTime: "23:00",
    priceRange: 2,
    categories: ["fast-food", "street-food"],
    featured: true,
    avgRating: 4.4,
    reviewCount: 2,
    ratingCounts: [0, 0, 0, 1, 1],
    coordinates: [89.1995, 23.1755],
    reviews: [
      { rating: 5, title: "So many options in one place", body: "Love the crispy chicken burger and loaded fries. Great place to visit with university friends." },
      { rating: 4, title: "Tasty snacks and good ambiance", body: "Lighting and seating are nice. Prices are reasonable for Palbari." },
    ],
  },
  {
    name: "Tasty Bites",
    slug: "tasty-bites-jessore",
    description: "Cozy cafe and fast food corner in Jessore specializing in crispy snacks, sandwiches, coffee, milkshakes, and quick evening meals.",
    address: "Arabpur, Jessore",
    city: "Jessore",
    area: "Arabpur",
    phone: "+880 1711-000104",
    email: "tastybites@justfoodreview.local",
    openingTime: "09:30",
    closingTime: "22:00",
    priceRange: 1,
    categories: ["cafe", "fast-food"],
    featured: true,
    avgRating: 4.5,
    reviewCount: 1,
    ratingCounts: [0, 0, 0, 0, 1],
    coordinates: [89.205, 23.171],
    reviews: [
      { rating: 5, title: "Perfect evening hangout", body: "The cold coffee and club sandwich are my go-to items. Very budget friendly." },
    ],
  },
  {
    name: "Mama's Kitchen",
    slug: "mamas-kitchen-jessore",
    description: "Popular student-friendly kitchen near JUST campus serving homestyle khichuri, egg bhuna, chicken curry, and fresh Bengali lunch sets.",
    address: "Palbari Road, Near JUST, Jessore",
    city: "Jessore",
    area: "Palbari",
    phone: "+880 1711-000105",
    email: "mamas@justfoodreview.local",
    openingTime: "08:00",
    closingTime: "21:30",
    priceRange: 1,
    categories: ["bengali", "biryani"],
    featured: false,
    avgRating: 4.8,
    reviewCount: 1,
    ratingCounts: [0, 0, 0, 0, 1],
    coordinates: [89.193, 23.182],
    reviews: [
      { rating: 5, title: "Feels like homemade food", body: "Clean, affordable, and the owner is very polite. Best lunch spot for students." },
    ],
  },
  {
    name: "Tea Time Library Corner",
    slug: "tea-time-jessore",
    description: "Relaxed tea and coffee spot near Central Library known for malai tea, ginger tea, biscuits, and friendly campus conversations.",
    address: "Churamonkati Road, Jessore",
    city: "Jessore",
    area: "Churamonkati",
    phone: "+880 1711-000106",
    email: "teatime@justfoodreview.local",
    openingTime: "07:30",
    closingTime: "22:00",
    priceRange: 1,
    categories: ["cafe", "street-food"],
    featured: false,
    avgRating: 4.7,
    reviewCount: 1,
    ratingCounts: [0, 0, 0, 0, 1],
    coordinates: [89.188, 23.189],
    reviews: [
      { rating: 5, title: "Best malai cha in town", body: "Great tea break spot between classes. Always fresh and super affordable." },
    ],
  },
];

async function run() {
  await connectDB();

  const passwordHash = await bcrypt.hash("demo1234", 12);

  let owner = await User.findOne({ email: "owner@justfoodreview.local" });
  if (!owner) {
    owner = await User.create({
      name: "Jessore Demo Owner",
      email: "owner@justfoodreview.local",
      passwordHash,
      role: "owner",
    });
  }

  let reviewer = await User.findOne({ email: "reviewer@justfoodreview.local" });
  if (!reviewer) {
    reviewer = await User.create({
      name: "Tanvir Ahmed",
      username: "tanvir",
      email: "reviewer@justfoodreview.local",
      passwordHash,
      role: "reviewer",
    });
  }

  const catMap = {};
  for (const cat of CATEGORIES) {
    let doc = await Category.findOne({ slug: cat.slug });
    if (!doc) {
      doc = await Category.create({ name: cat.name, slug: cat.slug, image: "" });
    }
    catMap[cat.slug] = doc._id;
  }

  for (const item of JESSORE_RESTAURANTS) {
    const existing = await Restaurant.findOne({ slug: item.slug });
    if (existing) {
      console.log(`Skipping existing restaurant: ${item.name}`);
      continue;
    }

    const restaurant = await Restaurant.create({
      owner: owner._id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      address: item.address,
      city: item.city,
      area: item.area,
      location: { type: "Point", coordinates: item.coordinates },
      phone: item.phone,
      email: item.email,
      openingTime: item.openingTime,
      closingTime: item.closingTime,
      closedDay: -1,
      priceRange: item.priceRange,
      categories: item.categories.map((s) => catMap[s]).filter(Boolean),
      status: "approved",
      featured: item.featured,
      avgRating: item.avgRating,
      reviewCount: item.reviewCount,
      ratingCounts: item.ratingCounts,
      viewCount: 50,
    });

    for (let i = 0; i < item.reviews.length; i++) {
      const r = item.reviews[i];
      await Review.create({
        restaurant: restaurant._id,
        user: reviewer._id,
        visitNumber: i + 1,
        rating: r.rating,
        title: r.title,
        body: r.body,
        verified: true,
        status: "approved",
        helpfulCount: 3 + i,
      });
    }
    console.log(`Seeded: ${item.name} (Jessore)`);
  }

  console.log("Jessore restaurant seed completed!");
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
