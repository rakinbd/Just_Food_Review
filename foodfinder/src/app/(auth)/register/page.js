import { Trophy, Users, Utensils } from "lucide-react";
import AuthForm from "@/components/forms/AuthForm";

export const metadata = { title: "Sign up - Just Food Review" };

const HIGHLIGHTS = [
  { Icon: Utensils, label: "Rate & Review Restaurants" },
  { Icon: Users, label: "Share Your Food Experience" },
  { Icon: Trophy, label: "Get Personalized Recommendations" },
];

export default async function Register({ searchParams }) {
  const { role } = await searchParams;

  return (
    <div className="relative overflow-hidden bg-[#0c0a09] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_60%,rgba(249,115,22,0.18),transparent_50%)]" />

      <div className="container-page relative grid min-h-[calc(100vh-68px)] items-center gap-10 py-14 lg:grid-cols-12">
        {/* Left Branding Column */}
        <div className="space-y-6 lg:col-span-6">
          <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
            Join <span className="text-orange-500">Just Food Review!</span>
          </h1>
          <p className="max-w-md text-base leading-relaxed text-stone-300 sm:text-lg">
            Create your account and be part of our foodie community in Jessore.
          </p>
          <div className="h-1 w-20 rounded-full bg-orange-500" />

          <div className="grid max-w-lg grid-cols-3 divide-x divide-orange-500/30 pt-2 text-center">
            {HIGHLIGHTS.map(({ Icon, label }) => (
              <div key={label} className="flex flex-col items-center px-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-orange-500/80 bg-orange-500/15 text-orange-400">
                  <Icon size={22} />
                </div>
                <span className="mt-2.5 text-xs font-medium leading-snug text-stone-200">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Cream Sign Up Card */}
        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <AuthForm
            mode="register"
            initialRole={role === "owner" ? "owner" : "reviewer"}
            styledCard
          />
        </div>
      </div>

      {/* Bottom Orange Wave Divider */}
      <svg viewBox="0 0 1440 80" className="block w-full fill-[#fff7ee]" preserveAspectRatio="none">
        <path d="M0,32 C240,80 480,0 720,36 C960,72 1200,8 1440,32 L1440,80 L0,80 Z" />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-gradient-to-r from-orange-600 via-orange-400 to-orange-600 opacity-90" />
    </div>
  );
}
