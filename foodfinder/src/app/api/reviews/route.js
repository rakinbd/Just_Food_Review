import { route } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { reviewSchema } from "@/validations";
import { createReview } from "@/services/review.service";

export const POST = route({ roles: ["reviewer"], schema: reviewSchema }, async ({ user, body }) => {
  await rateLimit(`review:${user.id}`, 5, 3600);
  await createReview(user.id, body);
});
