import UserTable from "@/components/dashboard/UserTable";
import { requirePageUser } from "@/lib/auth";

export default async function Page({ searchParams }) {
  await requirePageUser("admin");
  return <UserTable title="Manage reviewers" role="reviewer" q={String((await searchParams).q || "")} />;
}
