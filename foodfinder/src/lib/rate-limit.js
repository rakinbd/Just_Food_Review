import { headers } from "next/headers";
import { RateLimit } from "@/models";
import { AppError } from "@/lib/errors";

export async function clientIp() {
  const forwarded = (await headers()).get("x-forwarded-for")?.split(",").map((s) => s.trim()) ?? [];
  const hops = Number(process.env.TRUSTED_PROXY_HOPS || 1);
  return forwarded.at(-hops) || "local";
}

/** Fixed-window limiter stored in MongoDB so it works across server instances. */
export async function rateLimit(key, limit, windowSeconds) {
  const window = Math.floor(Date.now() / (windowSeconds * 1000));
  const entry = await RateLimit.findOneAndUpdate(
    { key: `${key}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * windowSeconds * 1000) } },
    { upsert: true, returnDocument: "after" },
  );
  if (entry.count > limit) throw new AppError("Too many attempts. Please try again later.", 429);
}
