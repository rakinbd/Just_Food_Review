import { route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { registerSchema } from "@/validations";
import { register } from "@/services/auth.service";

export const POST = route({ schema: registerSchema }, async ({ body }) => {
  await rateLimit(`register:${await clientIp()}`, 10, 3600);
  const user = await register(body);
  await createSession(user);
  return { redirect: user.role === "owner" ? "/owner/dashboard" : "/reviewer/profile" };
});
