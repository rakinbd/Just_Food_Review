import { route } from "@/lib/api";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { contactSchema } from "@/validations";
import { ContactMessage } from "@/models";

export const POST = route({ schema: contactSchema }, async ({ body }) => {
  await rateLimit(`contact:${await clientIp()}`, 5, 3600);
  await ContactMessage.create(body);
});
