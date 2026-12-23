import { route } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { reactionSchema } from "@/validations";
import { toggleReaction } from "@/services/review.service";

export const POST = route({ roles: ["reviewer"], schema: reactionSchema }, async ({ user, params, body }) => {
  await rateLimit(`react:${user.id}`, 100, 3600);
  return toggleReaction(params.id, user, body.type);
});
