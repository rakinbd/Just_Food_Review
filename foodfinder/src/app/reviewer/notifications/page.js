import Notifications from "@/components/dashboard/Notifications";
import { requirePageUser } from "@/lib/auth";

export default async function Page() {
  return <Notifications userId={(await requirePageUser("reviewer")).id} />;
}
