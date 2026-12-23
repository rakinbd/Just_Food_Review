import Link from "next/link";
import {
  ArrowRight, BadgeCheck, CheckCircle2, Heart, HelpCircle, Laptop,
  MapPin, MessageSquare, MousePointerClick, Search, ShieldCheck, Star, Users, Utensils, Zap,
} from "lucide-react";
import SmartImage from "@/components/common/SmartImage";
import RestaurantGrid from "@/components/restaurant/RestaurantGrid";
import { connectDB } from "@/lib/mongodb";
import * as restaurants from "@/services/restaurant.service";
import { plain } from "@/utils";

export default async function HomePage() {
  let featured = [], topRated = [], mostReviewed = [], recent = [];
  try {
    await connectDB();
    [featured, topRated, mostReviewed, recent] = await Promise.all([
      restaurants.featuredRestaurants(),
      restaurants.topRatedRestaurants(3),
      restaurants.mostReviewedRestaurants(3),
      restaurants.recentRestaurants(3),
    ]);
  } catch (err) {
    console.error("HomePage DB load skipped:", err?.message || err);
  }
  const heroImage = [...featured, ...topRated, ...recent].find((r) => r.coverImage)?.coverImage;
  const popularRestaurants = plain([...featured, ...topRated, ...mostReviewed, ...recent])
    .filter((restaurant, index, list) => list.findIndex((item) => String(item._id) === String(restaurant._id)) === index)
    .slice(0, 4);

  return (
    <div className="overflow-hidden bg-[#080706] text-white">
      <section className="relative isolate overflow-hidden bg-[#080706]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_74%_54%,rgba(239,92,16,.22),transparent_32%),linear-gradient(110deg,#090806_0%,#100c08_57%,#080706_100%)]" />
        {heroImage && <SmartImage src={heroImage} alt="" eager sizes="100vw" className="absolute inset-0 h-full w-full object-cover opacity-[0.13] mix-blend-screen" />}
        <img src="/logo.png" alt="" aria-hidden="true" className="pointer-events-none absolute top-0 left-[38%] h-full w-[55%] object-contain opacity-[0.12] mix-blend-screen" />
        <div className="absolute -right-40 -bottom-64 h-[32rem] w-[32rem] rounded-full border-[3rem] border-[#f97316]/10" />
        <div className="container-page relative grid min-h-[460px] items-center gap-4 py-12 sm:min-h-[490px] lg:grid-cols-[1.15fr_.85fr]">
          <div className="relative z-10">
            <p className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.25em] text-orange-400"><span className="h-1 w-8 rounded-full bg-orange-500" /> Good food. Good mood.</p>
            <h1 className="max-w-2xl text-4xl leading-[1.08] sm:text-5xl lg:text-[3.55rem]">
              Discover Great <span className="text-orange-500">Food.</span><br />Share Your <span className="text-orange-500">Experience.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-stone-300 sm:text-lg">Find the best restaurants, explore delicious dishes, and read honest reviews from real food lovers.</p>
            <form action="/explore" className="mt-6 flex max-w-2xl flex-col gap-2 rounded-full bg-white p-2 shadow-[0_12px_50px_rgba(0,0,0,.4)] sm:flex-row sm:items-center">
              <label className="flex min-w-0 flex-1 items-center gap-3 px-3 text-stone-800">
                <Search size={18} className="shrink-0" />
                <input name="q" aria-label="Restaurant or food" placeholder="Search for restaurant or dish..." className="min-w-0 flex-1 py-2 text-sm outline-none" />
              </label>
              <label className="flex items-center gap-2 border-stone-200 px-3 text-stone-800 sm:border-l">
                <MapPin size={18} className="shrink-0" />
                <input name="location" aria-label="Area or city" placeholder="Area or city" className="w-full py-2 text-sm outline-none sm:w-28" />
              </label>
              <button className="inline-flex items-center justify-center gap-2 rounded-full bg-orange-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-500"><Search size={17} /> Search</button>
            </form>
          </div>
          <div className="relative hidden min-h-[350px] items-center justify-center lg:flex">
            <div className="absolute h-64 w-64 rounded-full bg-orange-500/20 blur-[90px]" />
            {heroImage ? (
              <SmartImage src={heroImage} alt="Featured restaurant dish" eager sizes="440px" className="relative h-[340px] w-[440px] rounded-[48%] object-cover drop-shadow-[0_24px_36px_rgba(0,0,0,.7)]" />
            ) : (
              <img src="/logo.png" alt="Just Food Review" className="relative h-[370px] w-[440px] object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,.6)]" />
            )}
          </div>
        </div>
        <div className="container-page relative grid grid-cols-2 gap-4 pb-7 text-sm sm:grid-cols-4">
          {[
            [Star, "Top Rated", "Restaurants"],
            [Users, "Trusted Reviews", "from Real Users"],
            [Heart, "Save Your", "Favorite Foods"],
            [Zap, "Quick & Easy", "Search"],
          ].map(([Icon, title, detail]) => (
            <div key={title} className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white"><Icon size={18} fill="currentColor" /></span>
              <span className="leading-5"><strong className="block text-white">{title}</strong><span className="text-xs text-stone-400">{detail}</span></span>
            </div>
          ))}
        </div>
        <div className="h-2 bg-gradient-to-r from-orange-700 via-orange-400 to-orange-700 [clip-path:polygon(0_0,14%_70%,28%_100%,43%_65%,60%_60%,74%_100%,90%_35%,100%_0,100%_100%,0_100%)]" />
      </section>

      <section className="container-page pt-7 sm:pt-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl text-white sm:text-4xl">Popular Restaurants</h2>
            <p className="mt-1 text-sm text-stone-400">Top picks from your community</p>
          </div>
          <Link href="/explore" className="inline-flex items-center gap-2 rounded-full border border-orange-500/70 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-600">View all restaurants <ArrowRight size={16} /></Link>
        </div>
        {popularRestaurants.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {popularRestaurants.map((restaurant) => (
              <Link key={restaurant._id} href={`/restaurants/${restaurant.slug}`} className="group flex min-w-0 items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50 p-2 text-ink transition hover:-translate-y-1 hover:border-orange-400 hover:shadow-[0_12px_28px_rgba(249,115,22,.15)]">
                <SmartImage src={restaurant.coverImage} alt={restaurant.name} sizes="120px" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
                <span className="min-w-0 py-1">
                  <strong className="block truncate text-sm group-hover:text-orange-700">{restaurant.name}</strong>
                  <span className="mt-1 flex items-center gap-1 text-xs"><Star size={14} className="fill-amber-400 text-amber-500" /> {restaurant.avgRating?.toFixed(1) || "New"} <span className="text-stone-500">({restaurant.reviewCount || 0} reviews)</span></span>
                  <span className="mt-1 flex items-center gap-1 truncate text-xs text-stone-600"><MapPin size={13} /> {restaurant.city || restaurant.area || "Find on map"}</span>
                </span>
              </Link>
            ))}
          </div>
        ) : <RestaurantGrid items={[]} empty="Restaurants will appear here as they join" />}
      </section>

      <section className="container-page mt-8">
        <div className="grid items-center gap-6 rounded-2xl border border-orange-500/35 bg-[#0d0b09] px-6 py-6 sm:grid-cols-[1.1fr_2fr] sm:px-8">
          <div>
            <h2 className="text-2xl text-white">Why Choose <span className="text-orange-500">Just Food Review?</span></h2>
            <p className="mt-1 text-sm text-stone-400">Because good food deserves honest reviews!</p>
          </div>
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {[
              [ShieldCheck, "100% Genuine", "Reviews"],
              [Users, "Foodie", "Community"],
              [BadgeCheck, "Personalized", "Recommendations"],
              [Heart, "Save & Share", "Favorites"],
            ].map(([Icon, title, detail]) => (
              <div key={title} className="flex flex-col items-center border-l border-orange-500/35 px-2 text-center">
                <Icon size={24} className="mb-2 text-orange-500" />
                <span className="text-xs font-semibold text-white">{title}</span>
                <span className="text-xs text-stone-400">{detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Warm Cream Sections: Reviews -> About -> Contact */}
      <div className="mt-10 bg-[#fff7ee] text-[#1c1917]">
        {/* Reviews Section */}
        <section id="reviews" className="container-page py-14 sm:py-16">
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

        {/* About Section */}
        <section id="about" className="container-page border-t border-orange-100 py-14 sm:py-16">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-4">
              <h2 className="font-serif text-3xl font-bold text-[#1c1917]">
                About Just Food Review
              </h2>
              <div className="h-1 w-12 rounded-full bg-orange-500" />
              <p className="text-base leading-relaxed text-stone-700">
                Just Food Review is here to help food lovers in Jessore and beyond discover the best
                restaurants, cafes, and street food spots. Whether you&apos;re a student, a family,
                or a foodie, you can find honest reviews, compare ratings, and enjoy great food with
                confidence.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              {[
                { Icon: MapPin, title: "Discover Local Eateries", desc: "Find the best restaurants in Jessore and nearby areas." },
                { Icon: Star, title: "100% Honest Reviews", desc: "Get real reviews from real food lovers." },
                { Icon: Users, title: "Join a Foodie Community", desc: "Share your thoughts and help others." },
                { Icon: Heart, title: "Save Your Favorites", desc: "Keep your favorite foods and restaurants." },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex items-start gap-3.5 rounded-2xl border border-orange-100 bg-white/95 p-5 shadow-sm">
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

            <div className="flex justify-center lg:col-span-3">
              <div className="w-full max-w-xs rotate-2 rounded-3xl border-4 border-orange-500 bg-[#14110f] p-8 text-center text-white shadow-xl">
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

        {/* Contact Section */}
        <section id="contact" className="container-page border-t border-orange-100 py-14 sm:py-16">
          <div className="rounded-3xl border border-orange-100 bg-[#ffefe0]/70 px-6 py-12 text-center shadow-sm sm:px-10">
            <h2 className="font-serif text-3xl font-bold text-[#1c1917] sm:text-4xl">
              How to <span className="text-orange-500">Contact</span> Us?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-stone-700 sm:text-base">
              We&apos;re here to help! You can reach out to us for any queries, suggestions, or
              feedback about restaurants, food reviews, or our website.
            </p>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { Icon: Utensils, title: "Restaurant Suggestion", desc: "Recommend your favorite restaurant." },
                { Icon: Star, title: "Food Review", desc: "Share your review or rating." },
                { Icon: Laptop, title: "Website Issue", desc: "Report any technical problem." },
                { Icon: MessageSquare, title: "Feedback", desc: "Help us improve our platform." },
                { Icon: HelpCircle, title: "General Queries", desc: "Ask anything you want to know." },
              ].map(({ Icon, title, desc }) => (
                <div key={title} className="flex flex-col items-center rounded-2xl border border-orange-100 bg-white px-4 py-6 text-center shadow-sm">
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
    </div>
  );
}
