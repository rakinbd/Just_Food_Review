import { route } from "@/lib/api";
import { categorySchema } from "@/validations";
import { saveCategory, deleteCategory } from "@/services/admin.service";

export const PUT = route({ roles: ["admin"], schema: categorySchema }, async ({ params, body }) => {
  await saveCategory(body, params.id);
});
export const DELETE = route({ roles: ["admin"] }, ({ params }) => deleteCategory(params.id));
