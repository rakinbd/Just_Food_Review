import { Toaster } from "sonner";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { getCurrentUser } from "@/lib/auth";
import { unreadCount } from "@/services/notification.service";
import "./globals.css";

export const metadata = {
  title: { default: "Just Food Review — Discover Great Food", template: "%s | Just Food Review" },
  description: "Discover great restaurants, delicious food and honest reviews.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  const unread = user ? await unreadCount(user.id) : 0;
  return (
    <html lang="en">
      <body>
        <Navbar user={user && { role: user.role }} unread={unread} />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
