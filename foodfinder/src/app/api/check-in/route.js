import { route } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { checkInSchema } from "@/validations";
import { checkIn } from "@/services/visit.service";

export const POST = route({ roles: ["reviewer"], schema: checkInSchema }, async ({ user, body }) => {
  await rateLimit(`checkin:${user.id}`, 10, 3600);
  const restaurant = await checkIn(user.id, body);
  return { message: `Visit to ${restaurant.name} verified`, redirect: `/restaurants/${restaurant.slug}#review-form` };
});
