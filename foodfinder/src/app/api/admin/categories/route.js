import { route } from "@/lib/api";
import { categorySchema } from "@/validations";
import { saveCategory } from "@/services/admin.service";

export const POST = route({ roles: ["admin"], schema: categorySchema }, async ({ body }) => {
  await saveCategory(body);
});
