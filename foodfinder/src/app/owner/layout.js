import DashboardShell from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth";

const LINKS = [["/owner/dashboard", "Dashboard"], ["/owner/restaurants", "My restaurants"], ["/owner/restaurants/new", "Add restaurant"], ["/owner/menu", "Food menu"], ["/owner/reviews", "Customer reviews"], ["/owner/analytics", "Analytics"], ["/owner/notifications", "Notifications"], ["/owner/profile", "Profile"]];

export default async function Layout({ children }) {
  await requirePageUser("owner");
  return <DashboardShell title="Owner" links={LINKS}>{children}</DashboardShell>;
}
