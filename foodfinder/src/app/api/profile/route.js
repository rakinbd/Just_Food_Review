import { route } from "@/lib/api";
import { profileSchema } from "@/validations";
import { updateProfile } from "@/services/auth.service";

export const PUT = route({ roles: ["reviewer", "owner", "admin"], schema: profileSchema }, ({ user, body }) => updateProfile(user.id, body));
