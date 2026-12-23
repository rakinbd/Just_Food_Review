import { route } from "@/lib/api";
import { createCheckInCode } from "@/services/visit.service";

export const GET = route({ roles: ["owner"] }, ({ user, params }) => createCheckInCode(params.id, user.id));
