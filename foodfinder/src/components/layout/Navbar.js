"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";
import ActionButton from "@/components/common/ActionButton";

const LINKS = [["/", "Home"], ["/reviews", "Reviews"], ["/about", "About"], ["/contact", "Contact"]];
const HOME = {
  reviewer: ["/reviewer/profile", "/reviewer/notifications"],
  owner: ["/owner/dashboard", "/owner/notifications"],
  admin: ["/admin/dashboard", "/admin/dashboard"],
};

export default function Navbar({ user, unread }) {
  const pathname = usePathname();
  const showLandingLinks = !user && pathname === "/";
  const showHomeBtn = !user && (pathname === "/login" || pathname === "/register");

  const links = LINKS.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      className={`text-sm ${pathname === href ? "font-semibold text-orange-400" : "text-stone-200 hover:text-orange-300"}`}
    >
      {label}
    </Link>
  ));

  const account = user ? (
    <>
      <Link
        href={HOME[user.role][0]}
        className="rounded-full border border-stone-600 bg-transparent px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap transition hover:bg-white/10 sm:px-4 sm:py-2 sm:text-sm"
      >
        {user.role === "reviewer" ? "My account" : "Dashboard"}
      </Link>
      <ActionButton
        url="/api/auth/logout"
        method="POST"
        success="Logged out"
        className="rounded-full bg-orange-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition hover:bg-orange-500 sm:px-4 sm:py-2 sm:text-sm"
      >
        Log out
      </ActionButton>
    </>
  ) : (
    <>
      <Link
        href="/login"
        className="rounded-full border border-stone-600 bg-transparent px-3.5 py-1.5 text-xs font-medium text-white whitespace-nowrap transition hover:bg-white/10 sm:px-4 sm:py-2 sm:text-sm"
      >
        Log in
      </Link>
      <Link
        href="/register"
        className="rounded-full bg-orange-600 px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap transition hover:bg-orange-500 sm:px-4 sm:py-2 sm:text-sm"
      >
        Sign up
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090806]/95 backdrop-blur">
      <div className="container-page flex h-[64px] items-center gap-3 sm:h-[68px] sm:gap-6">
        <Link href="/" aria-label="Just Food Review home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Just Food Review" className="h-11 w-auto object-contain sm:h-14" />
        </Link>

        {showLandingLinks && (
          <nav className="hidden items-center gap-7 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 lg:flex">
            {links}
          </nav>
        )}

        {showHomeBtn && (
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-white whitespace-nowrap transition hover:border-orange-400 hover:text-orange-400 sm:text-sm"
          >
            Home
          </Link>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <Link
              href={HOME[user.role][1]}
              aria-label={`Notifications, ${unread} unread`}
              className="relative p-1.5 text-white sm:p-2"
            >
              <Bell size={18} className="sm:h-5 sm:w-5" />
              {unread > 0 && (
                <span className="absolute top-0 right-0 rounded-full bg-brand px-1.5 text-[10px] text-white">
                  {unread}
                </span>
              )}
            </Link>
          )}
          <div className="flex items-center gap-2">{account}</div>
        </div>
      </div>
    </header>
  );
}
