import { route } from "@/lib/api";
import { moderationSchema } from "@/validations";
import { moderateReview } from "@/services/admin.service";

export const PUT = route({ roles: ["admin"], schema: moderationSchema }, ({ user, params, body }) => moderateReview(user.id, params.id, body));
