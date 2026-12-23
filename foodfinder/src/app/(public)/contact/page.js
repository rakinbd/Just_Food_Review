import { Utensils, Star, Laptop, MessageSquare, HelpCircle } from "lucide-react";
import SmartForm from "@/components/forms/SmartForm";
import BackButton from "@/components/common/BackButton";
import { connectDB } from "@/lib/mongodb";
import { Setting } from "@/models";

export const metadata = { title: "Contact Us - Just Food Review" };

const CONTACT_REASONS = [
  {
    Icon: Utensils,
    title: "Restaurant Suggestion",
    desc: "Recommend your favorite restaurant.",
  },
  {
    Icon: Star,
    title: "Food Review",
    desc: "Share your review or rating.",
  },
  {
    Icon: Laptop,
    title: "Website Issue",
    desc: "Report any technical problem.",
  },
  {
    Icon: MessageSquare,
    title: "Feedback",
    desc: "Help us improve our platform.",
  },
  {
    Icon: HelpCircle,
    title: "General Queries",
    desc: "Ask anything you want to know.",
  },
];

export default async function Contact() {
  await connectDB();
  const settings = await Setting.findOne().lean();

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
              Contact Us
            </span>
            <h1 className="font-serif text-4xl font-bold leading-tight sm:text-5xl">
              Get in Touch with
              <br />
              Just Food <span className="text-orange-500">Review</span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-stone-300">
              Have a question, suggestion, or feedback? We&apos;d love to hear from you!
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

      {/* How to Contact Us Section */}
      <section className="container-page py-14 sm:py-16">
        <div className="rounded-3xl border border-orange-100 bg-[#ffefe0]/70 px-6 py-12 text-center shadow-sm sm:px-10">
          <h2 className="font-serif text-3xl font-bold text-[#1c1917] sm:text-4xl">
            How to <span className="text-orange-500">Contact</span> Us?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-700 sm:text-base">
            We&apos;re here to help! You can reach out to us for any queries, suggestions, or
            feedback about restaurants, food reviews, or our website.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {CONTACT_REASONS.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col items-center rounded-2xl border border-orange-100 bg-white px-4 py-6 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300"
              >
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-500">
                  <Icon size={24} />
                </div>
                <h3 className="text-sm font-bold text-[#1c1917]">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-stone-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
