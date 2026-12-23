import { route } from "@/lib/api";
import { foodSchema } from "@/validations";
import { updateFood, deleteFood } from "@/services/food.service";

export const PUT = route({ roles: ["owner"], schema: foodSchema }, async ({ user, params, body }) => {
  await updateFood(params.id, user.id, body);
});
export const DELETE = route({ roles: ["owner"] }, ({ user, params }) => deleteFood(params.id, user.id));
