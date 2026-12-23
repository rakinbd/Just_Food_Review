import { route } from "@/lib/api";
import { replySchema } from "@/validations";
import { saveReply } from "@/services/review.service";

export const PUT = route({ roles: ["owner"], schema: replySchema }, ({ user, params, body }) => saveReply(params.id, user.id, body.text));
