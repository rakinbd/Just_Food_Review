import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant } from "../src/models/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

await connectDB();
await Restaurant.findOneAndUpdate(
  { name: /^Jol Khabar$/i },
  { $set: { coverImage: "/images/jashore/jol-khabar.jpg" } }
);
console.log("Linked Jol Khabar!");
process.exit(0);
