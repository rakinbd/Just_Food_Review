import { route } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";
import { reportSchema } from "@/validations";
import { createReport } from "@/services/report.service";

export const POST = route({ roles: ["reviewer"], schema: reportSchema }, async ({ user, body }) => {
  await rateLimit(`report:${user.id}`, 20, 3600);
  await createReport(user.id, body);
});
