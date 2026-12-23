import { route } from "@/lib/api";
import { markRead } from "@/services/notification.service";

export const PUT = route({ roles: ["reviewer", "owner", "admin"] }, async ({ user }) => {
  await markRead(user.id);
});
