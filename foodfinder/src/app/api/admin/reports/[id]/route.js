import { route } from "@/lib/api";
import { moderationSchema } from "@/validations";
import { moderateReport } from "@/services/admin.service";

export const PUT = route({ roles: ["admin"], schema: moderationSchema }, ({ user, params, body }) => moderateReport(user.id, params.id, body));
