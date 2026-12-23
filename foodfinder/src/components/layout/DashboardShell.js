import DashboardSidebar from "./DashboardSidebar";
import { getCurrentUser } from "@/lib/auth";

export default async function DashboardShell({ title, links, children }) {
  const user = await getCurrentUser();

  return (
    <div className="relative min-h-[calc(100vh-68px)] overflow-hidden bg-[linear-gradient(135deg,#fff3e0_0%,#fff9f2_45%,#ffe8cc_100%)]">
      {/* Subtle warm radial glows */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-orange-300/20 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-amber-300/20 blur-3xl" />

      {/* Subtle Food Doodle Pattern Overlay */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]"
      >
        <defs>
          <pattern id="food-doodles" width="220" height="220" patternUnits="userSpaceOnUse">
            {/* Chef hat outline */}
            <path
              d="M36 52c-6 0-11-5-11-11 0-4 2-8 6-9 2-6 8-10 15-10s13 4 15 10c4 1 6 5 6 9 0 6-5 11-11 11v10H36V52z"
              fill="none"
              stroke="#ea580c"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Slice of pizza */}
            <path
              d="M150 30 L185 80 Q150 96 115 80 Z"
              fill="none"
              stroke="#ea580c"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="150" cy="60" r="4" fill="#ea580c" />
            <circle cx="138" cy="74" r="3" fill="#ea580c" />
            <circle cx="162" cy="72" r="3" fill="#ea580c" />
            {/* Fork & spoon hint */}
            <path
              d="M55 150 v35 M49 150 v14 a6 6 0 0 0 12 0 v-14 M82 150 v35 M76 150 c0 12 12 12 12 0"
              fill="none"
              stroke="#d97706"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Star accent */}
            <path
              d="M160 150 l4 9 10 1 -7 7 2 10 -9-5 -9 5 2-10 -7-7 10-1z"
              fill="none"
              stroke="#f97316"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Leaf */}
            <path
              d="M110 115 C118 102, 134 102, 136 118 C124 128, 112 124, 110 115 Z"
              fill="none"
              stroke="#65a30d"
              strokeWidth="2"
            />
            <circle cx="24" cy="120" r="4" fill="#fb923c" />
            <circle cx="196" cy="140" r="3.5" fill="#fbbf24" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#food-doodles)" />
      </svg>

      {/* Main Content */}
      <div className="container-page relative z-10 grid gap-6 pt-8 pb-20 md:grid-cols-[240px_1fr] md:items-start">
        <DashboardSidebar title={title} links={links} user={user} />
        <div className="min-w-0">{children}</div>
      </div>

      {/* Bottom Orange & Dark Wave Ribbon */}
      <div className="pointer-events-none relative -mt-12 w-full leading-none">
        <svg viewBox="0 0 1440 90" className="block w-full" preserveAspectRatio="none">
          <path
            d="M0,45 C240,90 480,0 720,45 C960,90 1200,10 1440,40 L1440,90 L0,90 Z"
            fill="#f97316"
          />
          <path
            d="M0,62 C260,95 520,25 760,60 C1000,92 1240,28 1440,56 L1440,90 L0,90 Z"
            fill="#0c0a09"
          />
        </svg>
      </div>
    </div>
  );
}
