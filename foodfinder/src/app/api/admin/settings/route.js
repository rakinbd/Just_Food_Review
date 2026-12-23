import { route } from "@/lib/api";
import { settingsSchema } from "@/validations";
import { Setting } from "@/models";

export const PUT = route({ roles: ["admin"], schema: settingsSchema }, async ({ body }) => {
  await Setting.updateOne({ key: "platform" }, body, { upsert: true });
});
