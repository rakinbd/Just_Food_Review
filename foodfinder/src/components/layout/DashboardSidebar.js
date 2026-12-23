"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Crown,
  Heart,
  LayoutGrid,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Star,
  Store,
  Trophy,
  Users,
  User,
  Utensils,
  X,
} from "lucide-react";
import ActionButton from "@/components/common/ActionButton";

function getIcon(label) {
  const key = label.toLowerCase();
  if (key.includes("activity")) return Activity;
  if (key.includes("leaderboard")) return Trophy;
  if (key.includes("overview") || key.includes("dashboard")) return LayoutGrid;
  if (key.includes("add your own")) return PlusCircle;
  if (key.includes("submission")) return Store;
  if (key.includes("users")) return Users;
  if (key.includes("owner")) return Crown;
  if (key.includes("review")) return Star;
  if (key.includes("wishlist") || key.includes("saved")) return Heart;
  if (key.includes("notification")) return Bell;
  if (key.includes("profile") || key.includes("setting")) return Settings;
  if (key.includes("restaurant")) return Store;
  if (key.includes("menu") || key.includes("food")) return Utensils;
  return LayoutGrid;
}

function SidebarContent({ title, links, user, pathname, onNavigate }) {
  const displayName = user?.name || title;
  const roleLabel =
    user?.role === "owner"
      ? "Restaurant Owner"
      : user?.role === "admin"
        ? "Administrator"
        : "Foodie Member";

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
      {/* Top User Profile Header */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e8dccd] text-[#1c1917]">
          <User size={30} fill="currentColor" />
        </div>
        <div className="min-w-0">
          <p className="truncate font-serif text-lg font-bold text-[#1c1917]">
            {displayName}
          </p>
          <p className="flex items-center gap-1 text-xs text-stone-600">
            <span>{roleLabel}</span>
            <Crown size={13} className="fill-amber-400 text-amber-500" />
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 pb-4">
        {links.map(([href, label]) => {
          const Icon = getIcon(label);
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                active
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-[#1c1917] hover:bg-orange-50"
              }`}
            >
              <Icon
                size={18}
                className={active ? "fill-white text-white" : "text-[#1c1917]"}
              />
              <span>{label}</span>
            </Link>
          );
        })}
        {user?.role === "admin" && (
          <ActionButton
            url="/api/auth/logout"
            method="POST"
            success="Logged out"
            className="mt-1 flex cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium whitespace-nowrap text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </ActionButton>
        )}
      </nav>

      {/* Bottom Dark Wave Promo Card */}
      <div className="relative mt-auto bg-[#0c0a09] px-4 pt-9 pb-6 text-center text-white">
        <svg
          viewBox="0 0 300 40"
          className="absolute inset-x-0 -top-1 w-full fill-white"
          preserveAspectRatio="none"
        >
          <path d="M0,0 L300,0 L300,12 Q150,48 0,12 Z" />
        </svg>
        <div className="absolute inset-x-0 -top-1 h-2 bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600" />
        <div className="relative mx-auto -mt-12 mb-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#0c0a09] bg-orange-500 text-white shadow-md">
          <Heart size={20} fill="currentColor" />
        </div>
        <p className="font-serif text-base font-bold italic leading-snug text-white">
          Save Your
          <br />
          <span className="text-orange-400">Favorite Restaurants!</span>
        </p>
      </div>
    </div>
  );
}

export default function DashboardSidebar({ title, links, user }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      {/* Mobile Left Menu Button Bar */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open dashboard menu"
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-sm font-semibold text-[#1c1917] shadow-sm transition hover:bg-orange-50"
        >
          <Menu size={18} className="text-orange-500" />
          <span>Menu</span>
        </button>
      </div>

      {/* Mobile Slide-In Left Drawer (always mounted for smooth slide animation) */}
      <div
        className={`fixed inset-0 z-[100] md:hidden ${drawerOpen ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 bg-black/50 backdrop-blur-[1px] transition-opacity duration-300 ${drawerOpen ? "opacity-100" : "opacity-0"}`}
        />
        <div
          className={`fixed top-0 bottom-0 left-0 z-[101] flex h-[100dvh] w-72 max-w-[82vw] flex-col p-2.5 transition-transform duration-300 ease-out ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close dashboard menu"
            className="absolute top-5 right-5 z-[102] flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-orange-100 text-[#1c1917] shadow-sm hover:bg-orange-200"
          >
            <X size={16} />
          </button>
          <SidebarContent
            title={title}
            links={links}
            user={user}
            pathname={pathname}
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>
      </div>

      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden md:block">
        <SidebarContent
          title={title}
          links={links}
          user={user}
          pathname={pathname}
        />
      </aside>
    </>
  );
}
