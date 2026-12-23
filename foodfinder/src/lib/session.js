import { SignJWT, jwtVerify } from "jose";

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters");
  return new TextEncoder().encode(value);
}

export const signToken = (payload, audience, expiresIn) =>
  new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setAudience(audience).setExpirationTime(expiresIn).sign(secret());

export async function verifyToken(token, audience) {
  if (!token) return null;
  try {
    return (await jwtVerify(token, secret(), { audience, algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
}
