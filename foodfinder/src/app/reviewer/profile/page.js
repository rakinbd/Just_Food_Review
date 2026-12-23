import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Crown,
  Heart,
  MessageSquareText,
  Pencil,
  Star,
  Store,
  Trophy,
  Utensils,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { Review, Wishlist, VisitVerification } from "@/models";

export default async function Page() {
  const user = await requirePageUser("reviewer");
  const [reviews, saved, visits] = await Promise.all([
    Review.countDocuments({ user: user.id }),
    Wishlist.countDocuments({ user: user.id }),
    VisitVerification.countDocuments({ user: user.id }),
  ]);

  const totalActivity = reviews + saved + visits;
  const memberYear = new Date().getFullYear();

  const stats = [
    {
      label: "Reviews Written",
      value: reviews,
      cta: "Write a Review",
      href: "/explore",
      Icon: MessageSquareText,
    },
    {
      label: "Saved Restaurants",
      value: saved,
      cta: "Explore Restaurants",
      href: "/explore",
      Icon: Utensils,
    },
    {
      label: "Wishlist Items",
      value: saved,
      cta: "Add to Wishlist",
      href: "/explore",
      Icon: Heart,
    },
  ];

  const quickActions = [
    { label: "Browse Restaurants", href: "/explore", Icon: Store },
    { label: "Write a Review", href: "/explore", Icon: Star },
    { label: "View Your Wishlist", href: "/reviewer/wishlist", Icon: Heart },
    { label: "Edit Profile", href: "/reviewer/edit-profile", Icon: Pencil },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#1c1917] sm:text-4xl">
            Hello, {user.name}! <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Here&apos;s what&apos;s happening with your account.
          </p>
        </div>

        <div className="inline-flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-100/80 px-4 py-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/20 text-orange-500">
            <Crown size={18} fill="currentColor" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-[#1c1917]">Foodie Member</p>
            <p className="text-xs text-stone-600">Since {memberYear}</p>
          </div>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, cta, href, Icon }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm transition hover:border-orange-300"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-500">
              <Icon size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-stone-600">{label}</p>
              <p className="text-3xl font-bold text-[#1c1917]">{value}</p>
              <Link
                href={href}
                className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:underline"
              >
                {cta} <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Your Activity & Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Your Activity */}
        <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <BarChart3 size={20} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1c1917]">Your Activity</h2>
              <p className="text-xs text-stone-600">
                Track your food journey on Just Food Review.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-center py-6 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-orange-500">
              <UtensilsCrossed size={34} />
            </div>

            {totalActivity === 0 ? (
              <>
                <h3 className="mt-4 text-lg font-bold text-[#1c1917]">No activity yet!</h3>
                <p className="mt-1 max-w-xs text-sm text-stone-600">
                  Start exploring restaurants, write reviews, and build your foodie profile.
                </p>
              </>
            ) : (
              <>
                <h3 className="mt-4 text-lg font-bold text-[#1c1917]">
                  You have {totalActivity} total activit{totalActivity === 1 ? "y" : "ies"}!
                </h3>
                <p className="mt-1 max-w-xs text-sm text-stone-600">
                  {reviews} review{reviews === 1 ? "" : "s"}, {saved} saved restaurant
                  {saved === 1 ? "" : "s"}, and {visits} verified visit{visits === 1 ? "" : "s"}.
                </p>
              </>
            )}

            <Link
              href="/explore"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-500"
            >
              Explore Restaurants <ArrowRight size={15} />
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1c1917]">Quick Actions</h2>
              <p className="text-xs text-stone-600">Jump right into your favorite features.</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {quickActions.map(({ label, href, Icon }) => (
              <Link
                key={label}
                href={href}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-orange-100 bg-[#fff5e8] px-3 py-5 text-center transition hover:-translate-y-0.5 hover:border-orange-300 hover:bg-orange-100/70"
              >
                <Icon size={22} className="text-[#1c1917]" />
                <span className="text-xs font-bold text-[#1c1917]">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Promo Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#0c0a09] px-6 py-5 text-white shadow-lg sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-500/20 text-amber-400">
            <Trophy size={26} />
          </div>
          <div>
            <h3 className="text-lg font-bold">Be a Foodie Star!</h3>
            <p className="text-xs text-stone-300 sm:text-sm">
              Share your honest reviews and help others discover great food in{" "}
              <span className="font-semibold text-orange-400">Jessore</span>.
            </p>
          </div>
        </div>

        <Link
          href="/explore"
          className="inline-flex items-center gap-2 rounded-full border border-orange-500 px-5 py-2.5 text-sm font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-white"
        >
          Start Reviewing <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
