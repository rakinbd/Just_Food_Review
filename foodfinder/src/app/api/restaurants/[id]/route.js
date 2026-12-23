import { route } from "@/lib/api";
import { restaurantSchema } from "@/validations";
import { updateRestaurant, deleteRestaurant } from "@/services/restaurant.service";

export const PUT = route({ roles: ["owner"], schema: restaurantSchema }, async ({ user, params, body }) => {
  await updateRestaurant(params.id, user.id, body);
  return { redirect: "/owner/restaurants" };
});
export const DELETE = route({ roles: ["owner"] }, ({ user, params }) => deleteRestaurant(params.id, user.id));
