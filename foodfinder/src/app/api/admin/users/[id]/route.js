import { route } from "@/lib/api";
import { moderationSchema } from "@/validations";
import { moderateUser } from "@/services/admin.service";

export const PUT = route({ roles: ["admin"], schema: moderationSchema }, ({ user, params, body }) => moderateUser(user.id, params.id, body));
