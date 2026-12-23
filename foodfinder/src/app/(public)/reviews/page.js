import { ArrowRight, CheckCircle2, MousePointerClick, Search, ShieldCheck, Star, Users, Utensils } from "lucide-react";
import BackButton from "@/components/common/BackButton";

export const metadata = { title: "Reviews - Just Food Review" };
export const revalidate = 300;

export default function ReviewsPage() {
  return (
    <div className="overflow-hidden bg-[#fff7ee]">
      {/* Dark Hero Banner */}
      <section className="relative bg-[#0c0a09] text-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_40%,rgba(249,115,22,0.18),transparent_55%)]" />
        <div className="container-page relative py-16 sm:py-24">
          <div className="mb-6">
            <BackButton label="Back" fallback="/" />
          </div>
          <div className="max-w-2xl space-y-5">
            <span className="inline-block rounded-full border border-orange-500/80 px-4 py-1.5 text-sm font-medium text-orange-400">
              Reviews
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Share Your Experience
              <br />
              with <span className="text-orange-500">Just Food Review</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-stone-300">
              Your opinion helps others find the best food places in Jessore and beyond. Leave a
              review, rate restaurants, and be a part of our foodie community!
            </p>
            <div className="h-1 w-16 rounded-full bg-orange-500" />
          </div>
        </div>

        {/* Orange Wave Divider */}
        <svg viewBox="0 0 1440 80" className="block w-full fill-[#fff7ee]" preserveAspectRatio="none">
          <path d="M0,24 C240,80 480,0 720,32 C960,64 1200,8 1440,40 L1440,80 L0,80 Z" />
        </svg>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600 opacity-90" />
      </section>

      {/* Cream Content Section */}
      <section className="container-page py-14 sm:py-20">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Why Reviews Matter? */}
          <div className="rounded-3xl border border-orange-100 bg-white/95 p-7 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                <Star size={22} fill="currentColor" />
              </div>
              <h2 className="font-serif text-2xl font-bold text-[#1c1917] sm:text-3xl">
                Why Reviews Matter?
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
              Reviews help you discover top-rated restaurants, avoid bad experiences, and find the
              best food spots in your area.
            </p>
            <div className="mt-7 grid grid-cols-3 divide-x divide-orange-100 text-center">
              {[
                { Icon: Users, label: "Help Others" },
                { Icon: ShieldCheck, label: "Build Trust" },
                { Icon: Utensils, label: "Improve Food Experience" },
              ].map(({ Icon, label }) => (
                <div key={label} className="flex flex-col items-center px-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                    <Icon size={24} />
                  </div>
                  <span className="mt-2.5 text-xs font-semibold text-[#1c1917] sm:text-sm">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* How to Give a Review? */}
          <div className="rounded-3xl border border-orange-100 bg-white/95 p-7 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                <MousePointerClick size={22} />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1c1917] sm:text-3xl">
                  How to Give a Review?
                </h2>
                <p className="text-sm text-stone-600">It&apos;s quick and easy!</p>
              </div>
            </div>
            <div className="mt-8 flex items-start justify-between gap-2 text-center">
              {[
                { Icon: Search, label: "1. Find a Restaurant" },
                { Icon: Star, label: "2. Rate & Write a Review" },
                { Icon: CheckCircle2, label: "3. Share Your Opinion" },
              ].map(({ Icon, label }, idx) => (
                <div key={label} className="flex flex-1 items-center">
                  <div className="flex flex-1 flex-col items-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                      <Icon size={24} />
                    </div>
                    <span className="mt-2.5 text-xs font-semibold text-[#1c1917] sm:text-sm">
                      {label}
                    </span>
                  </div>
                  {idx < 2 && <ArrowRight size={20} className="mb-6 shrink-0 text-orange-400" />}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
