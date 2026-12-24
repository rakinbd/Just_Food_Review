import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant } from "../src/models/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const IMAGE_MAP = [
  [/^Pachfhoron Hotel/i, "/images/jashore/pachfhoron.jpg"],
  [/^Tawaz$/i, "/images/jashore/tawaz.jpg"],
  [/^Cafe Jazzmon$/i, "/images/jashore/cafe-jazzmon.jpg"],
  [/^The City Lounge$/i, "/images/jashore/the-city-lounge.jpg"],
  [/^Cafe Delight$/i, "/images/jashore/cafe-delight.jpg"],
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
  console.log(`Total linked: ${matched}/5`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
