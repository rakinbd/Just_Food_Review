import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import { signToken, verifyToken } from "@/lib/session";
import { SESSION_COOKIE } from "@/constants";
import { User } from "@/models";

const WEEK = 60 * 60 * 24 * 7;

export async function createSession(user) {
  const token = await signToken({ sub: String(user._id), role: user.role, v: user.sessionVersion }, "session", "7d");
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: WEEK,
    secure: (process.env.APP_URL || "").startsWith("https://"),
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user, re-read from the database so role and suspension changes apply at once. */
export const getCurrentUser = cache(async () => {
  const payload = await verifyToken((await cookies()).get(SESSION_COOKIE)?.value, "session");
  if (!payload) return null;
  await connectDB();
  const user = await User.findById(payload.sub).lean();
  if (!user || user.suspended || user.sessionVersion !== payload.v) return null;
  return { id: String(user._id), name: user.name, email: user.email, role: user.role, avatar: user.avatar, bio: user.bio, business: { ...user.business } };
});

export async function requirePageUser(role) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (role && user.role !== role) redirect("/");
  return user;
}
