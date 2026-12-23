import Link from "next/link";
import { MapPin, Star, Users, Heart } from "lucide-react";
import BackButton from "@/components/common/BackButton";

export const metadata = { title: "About Just Food Review" };
export const revalidate = 300;

const FEATURES = [
  {
    Icon: MapPin,
    title: "Discover Local Eateries",
    desc: "Find the best restaurants in Jessore and nearby areas.",
  },
  {
    Icon: Star,
    title: "100% Honest Reviews",
    desc: "Get real reviews from real food lovers.",
  },
  {
    Icon: Users,
    title: "Join a Foodie Community",
    desc: "Share your thoughts and help others.",
  },
  {
    Icon: Heart,
    title: "Save Your Favorites",
    desc: "Keep your favorite foods and restaurants.",
  },
];

export default function About() {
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
              About Just Food Review
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Discover Great <span className="text-orange-500">Food.</span>
              <br />
              Share Your <span className="text-orange-500">Experience.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-stone-300">
              Just Food Review is a community-driven food discovery and restaurant review platform
              inspired by the Google Reviews experience.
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
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Intro Column */}
          <div className="space-y-4 lg:col-span-4">
            <h2 className="font-serif text-3xl font-bold text-[#1c1917]">
              About Just Food Review
            </h2>
            <div className="h-1 w-12 rounded-full bg-orange-500" />
            <p className="text-base leading-relaxed text-stone-700">
              Just Food Review is here to help food lovers in Jessore and beyond discover the best
              restaurants, cafes, and street food spots. Whether you&apos;re a student, a family, or
              a foodie, you can find honest reviews, compare ratings, and enjoy great food with
              confidence.
            </p>
          </div>

          {/* Center 2x2 Feature Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
            {FEATURES.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-orange-100 bg-white/95 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                  <Icon size={22} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#1c1917]">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-stone-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Right Highlight Card */}
          <div className="flex justify-center lg:col-span-3">
            <div className="relative w-full max-w-xs rotate-2 overflow-hidden rounded-3xl border-4 border-orange-500 bg-[#14110f] p-8 text-center text-white shadow-xl transition hover:rotate-0">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/20 text-orange-400">
                <MapPin size={26} />
              </div>
              <p className="font-serif text-3xl font-bold text-orange-400">Jessore</p>
              <p className="mt-2 text-xs text-stone-300">
                Local Restaurants • Cafes • Street Food • Honest Reviews
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
