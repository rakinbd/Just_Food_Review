// Creates indexes and the default categories. Safe to run more than once.
import mongoose from "mongoose";
import * as models from "../src/models/index.js";
import { DEFAULT_CATEGORIES } from "../src/constants/index.js";
import { slugify } from "../src/utils/index.js";

await mongoose.connect(process.env.MONGODB_URI);
for (const model of Object.values(models)) await model.createIndexes();
for (const name of DEFAULT_CATEGORIES) {
  await models.Category.updateOne({ slug: slugify(name) }, { $setOnInsert: { name } }, { upsert: true });
}
await models.Setting.updateOne({ key: "platform" }, {}, { upsert: true, setDefaultsOnInsert: true });
console.log("Database ready: indexes and categories created.");
await mongoose.disconnect();
