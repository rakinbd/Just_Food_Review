import DashboardShell from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth";

const LINKS = [
  ["/admin/dashboard", "Dashboard"],
  ["/admin/restaurants", "Restaurants"],
  ["/admin/users", "Users"],
  ["/admin/activity", "User Activity"],
  ["/admin/owners", "Owner of Restaurants"],
];

export default async function Layout({ children }) {
  await requirePageUser("admin");
  return (
    <DashboardShell title="Admin Panel" links={LINKS}>
      {children}
    </DashboardShell>
  );
}
