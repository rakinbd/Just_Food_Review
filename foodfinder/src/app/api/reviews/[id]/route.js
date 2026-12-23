import { route } from "@/lib/api";
import { reviewSchema } from "@/validations";
import { updateReview, deleteReview } from "@/services/review.service";

export const PUT = route({ roles: ["reviewer"], schema: reviewSchema }, ({ user, params, body }) => updateReview(params.id, user.id, body));
export const DELETE = route({ roles: ["reviewer"] }, ({ user, params }) => deleteReview(params.id, user.id));
