import DashboardShell from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth";

const LINKS = [
  ["/reviewer/profile", "Overview"],
  ["/explore", "Explore Restaurants"],
  ["/reviewer/add-restaurant", "Add Your Own Restaurant"],
  ["/reviewer/submissions", "My Restaurant Submissions"],
  ["/reviewer/reviews", "My reviews"],
  ["/reviewer/wishlist", "My wishlist"],
  ["/reviewer/notifications", "Notifications"],
  ["/leaderboard", "Leaderboard"],
  ["/reviewer/edit-profile", "Edit profile"],
];

export default async function Layout({ children }) {
  await requirePageUser("reviewer");
  return <DashboardShell title="My account" links={LINKS}>{children}</DashboardShell>;
}
