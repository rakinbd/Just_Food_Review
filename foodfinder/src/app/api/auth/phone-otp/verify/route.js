import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { z } from "zod";
import { PhoneOtp } from "@/models";
import { route } from "@/lib/api";
import { AppError } from "@/lib/errors";
import { signToken } from "@/lib/session";
import { rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  phone: z.string().trim().regex(/^\+\d{8,15}$/),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit OTP"),
});

export const POST = route({ roles: ["reviewer", "owner", "admin"], schema }, async ({ user, body }) => {
  const { phone, code } = body;
  await rateLimit(`phone-otp-ver:${phone}`, 10, 300);

  const record = await PhoneOtp.findOne({ user: user.id, phone, used: false }).sort({ createdAt: -1 });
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
  record.verified = true;
  await record.save();

  const token = await signToken({ sub: String(user.id), phone }, "phone-verified", "1h");
  (await cookies()).set("jfr_phone_verified", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 3600,
    secure: (process.env.APP_URL || "").startsWith("https://"),
  });

  return { verified: true, phone };
});
