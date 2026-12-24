import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant } from "../src/models/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

await connectDB();
await Restaurant.findOneAndUpdate(
  { name: /^Orient Food/i },
  { $set: { coverImage: "/images/jashore/orient-food.jpg" } }
);
console.log("Linked Orient Food Products!");
process.exit(0);
