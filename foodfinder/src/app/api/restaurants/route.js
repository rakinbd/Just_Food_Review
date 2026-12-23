import { route } from "@/lib/api";
import { restaurantSchema } from "@/validations";
import { searchRestaurants, createRestaurant } from "@/services/restaurant.service";

export const GET = route({}, async ({ request }) => {
  const result = await searchRestaurants(Object.fromEntries(new URL(request.url).searchParams));
  // Public API: leave out owner ids and internal moderation fields.
  return { ...result, items: result.items.map(({ owner, adminNote, ...item }) => item) };
});
export const POST = route({ roles: ["owner"], schema: restaurantSchema }, async ({ user, body }) => {
  await createRestaurant(user.id, body);
  return { redirect: "/owner/restaurants" };
});
