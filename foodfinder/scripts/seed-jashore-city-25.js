import dns from "dns";
import { connectDB } from "../src/lib/mongodb.js";
import { Restaurant, User, Category } from "../src/models/index.js";
import { slugify } from "../src/utils/index.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const IN_CITY_25 = [
  { name: "Cafe Mariot", address: "14 Rail Road", hours: "10 AM–10:30 PM*", open: "10:00", close: "22:30", priceRange: 2, phone: "01713-698941" },
  { name: "Tawaz", address: "14 Rail Road", hours: "10:30 AM–11 PM*", open: "10:30", close: "23:00", priceRange: 2, phone: "01322-909341" },
  { name: "Cafe Delight", address: "City Plaza, 1st Floor", hours: "10 AM–10 PM*", open: "10:00", close: "22:00", priceRange: 2, phone: "01711-470280" },
  { name: "Luxury Dine", address: "Burhan Shah Road, Jashore Club Area", hours: "12 PM–11 PM", open: "12:00", close: "23:00", priceRange: 3, phone: "01748-696963" },
  { name: "Nazma Hotel and Restaurant", address: "Beside Jess Tower, M.K. Road", hours: "6 AM–11 PM", open: "06:00", close: "23:00", priceRange: 2, phone: "01906-526519" },
  { name: "Kacchi Bhai - Jashore", address: "Seven Heaven, 3 Rail Road", hours: "11:30 AM–11 PM* · ৳200–600*", open: "11:30", close: "23:00", priceRange: 2, phone: "01329-702991" },
  { name: "Addakhana", address: "40 Mujib Sorok, Opposite Circuit House", hours: "11 AM–10 PM · ৳200–400*", open: "11:00", close: "22:00", priceRange: 2, phone: "01670-665745" },
  { name: "Pachfhoron Hotel & Restaurant", address: "M.K. Road, 5686+6P4", hours: "8 AM–12 AM", open: "08:00", close: "23:59", priceRange: 2, phone: "01724-618820" },
  { name: "Jolojog", address: "Chourasta, Jashore", hours: "7 AM–9 PM", open: "07:00", close: "21:00", priceRange: 2, phone: "01711-244911" },
  { name: "Cafe Nur Hotel and Restaurant", address: "11 RN Road", hours: "7 AM–11:30 PM", open: "07:00", close: "23:30", priceRange: 2, phone: "01711-280176" },
  { name: "Cafe Pressclub", address: "30, Press Club, Mujib Sorok", hours: "7 AM–11:30 PM", open: "07:00", close: "23:30", priceRange: 2, phone: "01787-434344" },
  { name: "Cafe Zotpot", address: "30 Mujib Sorok", hours: "9:30 AM–9 PM", open: "09:30", close: "21:00", priceRange: 2, phone: "01855-965353" },
  { name: "New Nur Hotel & Restaurant", address: "7 Maulana Mohammad Ali Road", hours: "6 AM–12 AM", open: "06:00", close: "23:59", priceRange: 2, phone: "01316-316024" },
  { name: "The City Lounge", address: "City Plaza Road, Gohata Road", hours: "10 AM–11 PM", open: "10:00", close: "23:00", priceRange: 2, phone: "01335-908321" },
  { name: "Joyoti Hotel and Restaurant", address: "22 C, Mujib Sarak", hours: "Not verified", open: "10:00", close: "22:00", priceRange: 2, phone: "01733-278370" },
  { name: "Orient Food Products", address: "MKM Tower, 3rd Floor, Rail Road", hours: "9 AM–10 PM", open: "09:00", close: "22:00", priceRange: 2, phone: "01304-269242" },
  { name: "4Q Restaurant", address: "5666+2M6, Jashore", hours: "8 AM–11 PM", open: "08:00", close: "23:00", priceRange: 2, phone: "01833-102607" },
  { name: "Food Valley Restaurant", address: "15 Kashoblal Road", hours: "10 AM–11 PM", open: "10:00", close: "23:00", priceRange: 2, phone: "01783-701602" },
  { name: "Star Cafe", address: "18 M.K. Road", hours: "10 AM–12:30 PM*", open: "10:00", close: "12:30", priceRange: 2, phone: "01926-367744" },
  { name: "Jol Khabar", address: "Jashore City", hours: "Inconsistent schedule", open: "10:00", close: "22:00", priceRange: 2, phone: "01756-786672" },
  { name: "Cafe Jazzmon", address: "Near Ad-Din Hospital, Rail Road", hours: "10 AM–11 PM (Friday: 3 PM–11 PM)", open: "10:00", close: "23:00", priceRange: 2, phone: "01966-999909" },
  { name: "Park Fantasy", address: "Pouro Park Road", hours: "9 AM–10 PM", open: "09:00", close: "22:00", priceRange: 1, phone: "01986-640177" },
  { name: "Cafe De Light – Jess Tower", address: "Jess Tower, M.K. Road", hours: "11 AM–11 PM", open: "11:00", close: "23:00", priceRange: 2, phone: "01790-022250" },
  { name: "Tasty Village", address: "56C2+9JR, Jashore", hours: "11 AM–11 PM", open: "11:00", close: "23:00", priceRange: 2, phone: "01626-036882" },
  { name: "Candle Light Cafe", address: "Zero Point, Eidgah Mor", hours: "Not verified", open: "10:00", close: "22:00", priceRange: 2, phone: "01729-586781" },
];

async function run() {
  await connectDB();

  const owner = (await User.findOne({ role: "owner" })) || (await User.findOne({ role: "admin" }));
  const cat = await Category.findOne();
  if (!owner) throw new Error("No owner/admin user found");

  // Remove coverImage & email from all existing restaurants
  await Restaurant.updateMany({}, { $set: { coverImage: "", gallery: [], email: "" } });
  console.log("Cleared coverImage, gallery, and email from all existing restaurants.");

  let added = 0;
  let updated = 0;
  for (const r of IN_CITY_25) {
    const slug = `${slugify(r.name)}-jashore`;
    const exists = await Restaurant.findOne({ slug });
    if (exists) {
      await Restaurant.updateOne(
        { _id: exists._id },
        {
          $set: {
            name: r.name,
            address: r.address,
            city: "Jashore",
            area: r.address,
            phone: r.phone,
            email: "",
            coverImage: "",
            gallery: [],
            openingTime: r.open,
            closingTime: r.close,
            priceRange: r.priceRange,
            placement: "in_city",
            nearbyUniversity: "",
            additionalInfo: `Hours: ${r.hours}`,
            status: "approved",
          },
        }
      );
      updated++;
    } else {
      await Restaurant.create({
        owner: owner._id,
        name: r.name,
        slug,
        description: `${r.name} — located at ${r.address}, Jashore.`,
        address: r.address,
        city: "Jashore",
        area: r.address,
        location: { type: "Point", coordinates: [89.2167, 23.1667] },
        phone: r.phone,
        email: "",
        coverImage: "",
        gallery: [],
        openingTime: r.open,
        closingTime: r.close,
        closedDay: -1,
        priceRange: r.priceRange,
        categories: cat ? [cat._id] : [],
        placement: "in_city",
        nearbyUniversity: "",
        additionalInfo: `Hours: ${r.hours}`,
        status: "approved",
      });
      added++;
    }
  }

  console.log({
    added,
    updated,
    totalRestaurants: await Restaurant.countDocuments(),
    inCity: await Restaurant.countDocuments({ placement: "in_city" }),
    nearUniversity: await Restaurant.countDocuments({ placement: "near_university" }),
  });
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
