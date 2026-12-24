import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant } from "../src/models/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const IMAGE_MAP = [
  [/^Cafe De Light/i, "/images/jashore/cafe-de-light.jpg"],
  [/^Addakhana$/i, "/images/jashore/addakhana.jpg"],
  [/^Cafe Mariot$/i, "/images/jashore/cafe-mariot.jpg"],
  [/^Park Fantasy$/i, "/images/jashore/park-fantasy.jpg"],
  [/^Cafe Pressclub$/i, "/images/jashore/cafe-pressclub.jpg"],
  [/^New Nur Hotel/i, "/images/jashore/new-nur-hotel.jpg"],
  [/^Cafe Nur Hotel/i, "/images/jashore/cafe-nur-hotel.jpg"],
  [/^Tasty Village$/i, "/images/jashore/tasty-village.jpg"],
  [/^Cafe Zotpot$/i, "/images/jashore/cafe-zotpot.jpg"],
  [/^Food Valley Restaurant$/i, "/images/jashore/food-valley.jpg"],
  [/^Jolojog$/i, "/images/jashore/jolojog.jpg"],
  [/^4Q Restaurant$/i, "/images/jashore/4q-restaurant.jpg"],
  [/^Kacchi Bhai/i, "/images/jashore/kacchi-bhai.jpg"],
  [/^Luxury Dine$/i, "/images/jashore/luxury-dine.jpg"],
  [/^Nazma Hotel/i, "/images/jashore/nazma-hotel.jpg"],
];

async function run() {
  await connectDB();
  let matched = 0;
  for (const [pattern, coverImage] of IMAGE_MAP) {
    const res = await Restaurant.findOneAndUpdate(
      { name: pattern },
      { $set: { coverImage } },
      { returnDocument: "after" }
    );
    if (res) {
      matched++;
      console.log(`Linked: ${res.name} -> ${coverImage}`);
    } else {
      console.log(`NOT FOUND: ${pattern}`);
    }
  }
  console.log(`Total linked: ${matched}/15`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
