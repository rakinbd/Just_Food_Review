import { route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/validations";
import { authenticate } from "@/services/auth.service";

export const POST = route({ schema: loginSchema }, async ({ body }) => {
  await rateLimit(`login:${await clientIp()}`, 20, 900);
  await rateLimit(`login:${(body.identifier || body.email).toLowerCase()}`, 8, 900);
  const user = await authenticate(body);
  await createSession(user);
  return { redirect: { admin: "/admin/dashboard", owner: "/owner/dashboard", reviewer: "/reviewer/profile" }[user.role] };
});
