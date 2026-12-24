import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant } from "../src/models/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

await connectDB();
await Restaurant.findOneAndUpdate(
  { name: /^Candle Light Cafe$/i },
  { $set: { coverImage: "/images/jashore/candle-light-cafe.jpg" } }
);
await Restaurant.findOneAndUpdate(
  { name: /^Star Cafe$/i },
  { $set: { coverImage: "/images/jashore/star-cafe.jpg" } }
);
console.log("Linked Candle Light Cafe and Star Cafe!");
process.exit(0);
