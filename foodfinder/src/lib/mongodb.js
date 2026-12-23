import mongoose from "mongoose";

const cache = (globalThis.mongooseCache ??= { promise: null });

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  cache.promise ??= mongoose.connect(process.env.MONGODB_URI, { maxPoolSize: 10 }).catch((error) => {
    cache.promise = null;
    throw error;
  });
  return cache.promise;
}
