import AuthForm from "@/components/forms/AuthForm";

export const metadata = { title: "Log in - Just Food Review" };

export default async function Login({ searchParams }) {
  const { role } = await searchParams;

  return (
    <div className="relative overflow-hidden bg-[#0c0a09] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_60%,rgba(249,115,22,0.18),transparent_50%)]" />

      <div className="container-page relative grid min-h-[calc(100vh-68px)] items-center gap-10 py-14 lg:grid-cols-12">
        {/* Left Branding Column */}
        <div className="space-y-5 lg:col-span-6">
          <h1 className="font-serif text-5xl font-bold italic leading-tight sm:text-6xl">
            Welcome <span className="text-orange-500">Back!</span>
          </h1>
          <h2 className="text-2xl font-bold sm:text-3xl">
            Login to <span className="text-orange-500">Just Food Review</span>
          </h2>
          <p className="max-w-md text-base leading-relaxed text-stone-300">
            Explore great food, share your experience and discover the best restaurants in Jessore!
          </p>
          <div className="h-1 w-20 rounded-full bg-orange-500" />
        </div>

        {/* Right Cream Login Card */}
        <div className="flex justify-center lg:col-span-6 lg:justify-end">
          <AuthForm
            mode="login"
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
