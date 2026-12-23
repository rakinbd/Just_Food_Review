import { route } from "@/lib/api";
import { foodSchema } from "@/validations";
import { createFood } from "@/services/food.service";

export const POST = route({ roles: ["owner"], schema: foodSchema }, async ({ user, body }) => {
  await createFood(user.id, body);
});
