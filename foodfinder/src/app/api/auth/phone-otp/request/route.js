import crypto from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { PhoneOtp } from "@/models";
import { route } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const OTP_TTL_SECONDS = 300;
const schema = z.object({
  phone: z.string().trim().regex(/^\+\d{8,15}$/, "Enter a valid phone number with country code (e.g. +8801712345678)"),
});

export const POST = route({ roles: ["reviewer", "owner", "admin"], schema }, async ({ user, body }) => {
  const { phone } = body;
  await rateLimit(`phone-otp-ip:${await clientIp()}`, 20, 300);
  await rateLimit(`phone-otp:${phone}`, 5, 300);

  await PhoneOtp.updateMany({ user: user.id, phone, used: false }, { $set: { used: true } });

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000);

  await PhoneOtp.create({ user: user.id, phone, codeHash, expiresAt });

  // Send SMS via configured webhook/gateway if available
  const smsUrl = process.env.SMS_GATEWAY_URL;
  let smsSent = false;
  if (smsUrl) {
    try {
      await fetch(smsUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.SMS_GATEWAY_API_KEY ? { Authorization: `Bearer ${process.env.SMS_GATEWAY_API_KEY}` } : {}),
        },
        body: JSON.stringify({ to: phone, message: `Your Just Food Review verification OTP is ${code}. Valid for 5 minutes.` }),
      });
      smsSent = true;
    } catch (err) {
      console.error("[PHONE-OTP] SMS gateway error:", err.message);
    }
  } else {
    console.log(`[PHONE-OTP] Verification code for ${phone} (user ${user.id}): ${code} (expires in 5m)`);
  }

  const exposeDevCode = !smsSent && (process.env.NODE_ENV !== "production" || !smsUrl);
  return {
    message: `A 6-digit OTP has been sent to ${phone}.`,
    expiresInSeconds: OTP_TTL_SECONDS,
    ...(exposeDevCode ? { devCode: code } : {}),
  };
});
