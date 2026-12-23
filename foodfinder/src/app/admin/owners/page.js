import OwnerApplicationsClient from "@/components/dashboard/OwnerApplicationsClient";
import { requirePageUser } from "@/lib/auth";
import { Restaurant } from "@/models";
import { plain } from "@/utils";

export default async function Page() {
  await requirePageUser("admin");
  const docs = await Restaurant.find()
    .populate("owner", "name email")
    .sort({ status: -1, createdAt: -1 })
    .lean();
  // Sort pending applications to the very top
  const sorted = [...docs].sort((a, b) => (a.status === "pending" ? -1 : 1) - (b.status === "pending" ? -1 : 1));
  return <OwnerApplicationsClient initialApplications={plain(sorted)} />;
}
