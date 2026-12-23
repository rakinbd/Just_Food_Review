"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, X } from "lucide-react";
import ActionButton from "@/components/common/ActionButton";

const LINKS = [["/", "Home"], ["/reviews", "Reviews"], ["/about", "About"], ["/contact", "Contact"]];
const HOME = {
  reviewer: ["/reviewer/profile", "/reviewer/notifications"],
  owner: ["/owner/dashboard", "/owner/notifications"],
  admin: ["/admin/dashboard", "/admin/dashboard"],
};

export default function Navbar({ user, unread }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // Show Home / Reviews / About / Contact only on the public landing page when logged out
  const showLandingLinks = !user && pathname === "/";

  const links = LINKS.map(([href, label]) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      className={`text-sm ${pathname === href ? "font-semibold text-orange-400" : "text-stone-200 hover:text-orange-300"}`}
    >
      {label}
    </Link>
  ));

  const account = user ? (
    <>
      <Link
        href={HOME[user.role][0]}
        onClick={() => setOpen(false)}
        className="rounded-full border border-stone-600 bg-transparent px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
      >
        {user.role === "reviewer" ? "My account" : "Dashboard"}
      </Link>
      <ActionButton
        url="/api/auth/logout"
        method="POST"
        success="Logged out"
        className="rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-500"
      >
        Log out
      </ActionButton>
    </>
  ) : (
    <>
      <Link
        href="/login"
        onClick={() => setOpen(false)}
        className="btn-secondary rounded-full border-stone-600 bg-transparent text-white hover:bg-white/10 hover:text-white"
      >
        Log in
      </Link>
      <Link
        href="/register"
        onClick={() => setOpen(false)}
        className="btn-primary rounded-full bg-orange-600 hover:bg-orange-500"
      >
        Sign up
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#090806]/95 backdrop-blur">
      <div className="container-page flex h-[68px] items-center gap-6">
        <Link href="/" aria-label="Just Food Review home" className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Just Food Review" className="h-14 w-auto object-contain" />
        </Link>

        {showLandingLinks && (
          <nav className="hidden items-center gap-7 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 lg:flex">
            {links}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {user && (
            <Link
              href={HOME[user.role][1]}
              aria-label={`Notifications, ${unread} unread`}
              className="relative p-2 text-white"
            >
              <Bell size={20} />
              {unread > 0 && (
                <span className="absolute top-0 right-0 rounded-full bg-brand px-1.5 text-[10px] text-white">
                  {unread}
                </span>
              )}
            </Link>
          )}
          <div className="hidden items-center gap-2 lg:flex">{account}</div>
          <button
            className="p-2 text-white lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="container-page flex flex-col items-start gap-4 border-t border-white/10 py-4 lg:hidden">
          {showLandingLinks && links}
          <div className="flex gap-2">{account}</div>
        </div>
      )}
    </header>
  );
}
