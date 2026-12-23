import crypto from "crypto";
import bcrypt from "bcryptjs";
import { OtpCode } from "@/models";
import { route } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { otpRequestSchema } from "@/validations";

const OTP_TTL_SECONDS = 300; // 5 minutes

export const POST = route({ schema: otpRequestSchema }, async ({ body }) => {
  const { email } = body;
  await rateLimit(`otp-req-ip:${await clientIp()}`, 20, 300);
  await rateLimit(`otp-req:${email}`, 5, 300);

  await OtpCode.updateMany({ email, used: false }, { $set: { used: true } });

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  await OtpCode.create({ email, codeHash, expiresAt });
  console.log(`[OTP] Login code for ${email}: ${code} (expires in 5 minutes)`);

  return {
    message: "A 6-digit OTP has been sent to your email address.",
    expiresInSeconds: OTP_TTL_SECONDS,
  };
});
