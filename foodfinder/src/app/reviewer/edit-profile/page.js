import ProfileSettings from "@/components/dashboard/ProfileSettings";
import { requirePageUser } from "@/lib/auth";

export default async function Page() {
  return <ProfileSettings user={await requirePageUser("reviewer")} />;
}
