import { route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { passwordSchema } from "@/validations";
import { changePassword } from "@/services/auth.service";

export const PUT = route({ roles: ["reviewer", "owner", "admin"], schema: passwordSchema }, async ({ user, body }) => {
  await rateLimit(`password:${user.id}`, 5, 900);
  await createSession(await changePassword(user.id, body));
});
