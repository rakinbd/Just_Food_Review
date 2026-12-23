import DashboardShell from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth";

const LINKS = [
  ["/explore", "Explore Restaurants"],
  ["/leaderboard", "Leaderboard"],
  ["/reviewer/edit-profile", "Edit Profile"],
];

export default async function Layout({ children }) {
  await requirePageUser("reviewer");
  return <DashboardShell title="My account" links={LINKS}>{children}</DashboardShell>;
}
