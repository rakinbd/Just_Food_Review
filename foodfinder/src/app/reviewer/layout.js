import DashboardShell from "@/components/layout/DashboardShell";
import { requirePageUser } from "@/lib/auth";

const LINKS = [
  ["/reviewer/profile", "Overview"],
  ["/explore", "Explore Restaurants"],
  ["/leaderboard", "Leaderboard"],
  ["/reviewer/reviews", "My Reviews"],
  ["/reviewer/wishlist", "My Wishlist"],
  ["/reviewer/add-restaurant", "Add a New Restaurant"],
  ["/reviewer/submissions", "My Restaurant Submission"],
  ["/reviewer/edit-profile", "Edit Profile"],
];

export default async function Layout({ children }) {
  await requirePageUser("reviewer");
  return <DashboardShell title="My account" links={LINKS}>{children}</DashboardShell>;
}
