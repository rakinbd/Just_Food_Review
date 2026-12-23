import crypto from "crypto";
import bcrypt from "bcryptjs";
import { OtpCode, User } from "@/models";
import { route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { AppError } from "@/lib/errors";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { otpVerifySchema } from "@/validations";

export const POST = route({ schema: otpVerifySchema }, async ({ body }) => {
  const { email, code } = body;
  await rateLimit(`otp-ver-ip:${await clientIp()}`, 20, 300);
  await rateLimit(`otp-verify:${email}`, 10, 300);

  const record = await OtpCode.findOne({ email, used: false }).sort({ createdAt: -1 });
  if (!record || record.expiresAt < new Date()) {
    throw new AppError("OTP has expired. Please request a new code.", 400);
  }
  if (record.attempts >= 5) {
    record.used = true;
    await record.save();
    throw new AppError("Too many failed attempts. Please request a new OTP.", 429);
  }

  const valid = await bcrypt.compare(code, record.codeHash);
  if (!valid) {
    record.attempts += 1;
    await record.save();
    throw new AppError("Invalid OTP code. Please try again.", 401);
  }

  record.used = true;
  await record.save();

  let user = await User.findOne({ email });
  if (user) {
    if (user.suspended) throw new AppError("This account has been suspended", 403);
    if (user.role !== "owner" && user.role !== "admin") {
      throw new AppError("This email is already registered as a reviewer account.", 409);
    }
  } else {
    const defaultName = email.split("@")[0].replace(/[._-]+/g, " ").slice(0, 60) || "Restaurant Owner";
    const randomPassword = crypto.randomBytes(24).toString("hex");
    user = await User.create({
      name: defaultName,
      email,
      passwordHash: await bcrypt.hash(randomPassword, 12),
      role: "owner",
    });
  }

  await createSession(user);
  return {
    user: { id: String(user._id), name: user.name, email: user.email, role: user.role },
    redirectTo: user.role === "admin" ? "/admin/dashboard" : "/owner/dashboard",
  };
});
