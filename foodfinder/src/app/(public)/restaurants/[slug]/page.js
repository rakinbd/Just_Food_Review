import { notFound } from "next/navigation";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { getRestaurantBySlug, recordView } from "@/services/restaurant.service";
import RestaurantHeader from "@/components/restaurant/RestaurantHeader";
import RestaurantInfo from "@/components/restaurant/RestaurantInfo";
import MenuSection from "@/components/food/MenuSection";
import ReviewSection from "@/components/review/ReviewSection";
import BackButton from "@/components/common/BackButton";
import { plain } from "@/utils";

export default async function RestaurantPage({ params, searchParams }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  await connectDB();
  const viewer = await getCurrentUser();
  const restaurant = await getRestaurantBySlug(slug, viewer);
  if (!restaurant) notFound();
  if (restaurant.status === "approved" && String(restaurant.owner) !== viewer?.id && viewer?.role !== "admin") {
    after(() => recordView(restaurant._id));
  }
  const data = plain(restaurant);
  return (
    <div className="container-page py-6">
      <div className="mb-4">
        <BackButton label="Back" fallback="/explore" />
      </div>
      {data.status !== "approved" && <p className="mb-4 rounded-lg bg-amber-100 p-3 text-sm">Preview only: this listing is {data.status} and hidden from the public.</p>}
      <RestaurantHeader restaurant={data} viewer={viewer} />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-10">
          <p className="whitespace-pre-line text-stone-700">{data.description}</p>
          <MenuSection restaurantId={data._id} />
          {data.gallery.length > 0 && (
            <section>
              <h2 className="mb-3 text-2xl">Photos</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {data.gallery.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`${data.name} photo`} loading="lazy" className="h-36 w-full rounded-xl object-cover" /></a>
                ))}
              </div>
            </section>
          )}
          <ReviewSection restaurant={data} viewer={viewer} query={query} />
        </div>
        <RestaurantInfo restaurant={data} />
      </div>
    </div>
  );
}
