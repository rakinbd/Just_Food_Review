"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Crown,
  Heart,
  LayoutGrid,
  LogOut,
  PlusCircle,
  Settings,
  Star,
  Store,
  Users,
  User,
  Utensils,
} from "lucide-react";
import ActionButton from "@/components/common/ActionButton";

function getIcon(label) {
  const key = label.toLowerCase();
  if (key.includes("activity")) return Activity;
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

export default function DashboardSidebar({ title, links, user }) {
  const pathname = usePathname();
  const displayName = user?.name || title;
  const roleLabel =
    user?.role === "owner"
      ? "Restaurant Owner"
      : user?.role === "admin"
        ? "Administrator"
        : "Foodie Member";

  return (
    <aside className="flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm">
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
      <nav className="flex gap-1 overflow-x-auto px-3 pb-4 md:flex-col">
        {links.map(([href, label]) => {
          const Icon = getIcon(label);
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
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

      {/* Bottom Dark Wave Promo Card (Desktop) */}
      <div className="relative mt-auto hidden bg-[#0c0a09] px-4 pt-9 pb-6 text-center text-white md:block">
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
    </aside>
  );
}
