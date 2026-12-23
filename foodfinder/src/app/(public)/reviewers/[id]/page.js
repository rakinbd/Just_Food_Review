import { notFound } from "next/navigation";
import mongoose from "mongoose";
import ReviewCard from "@/components/review/ReviewCard";
import SmartImage from "@/components/common/SmartImage";
import EmptyState from "@/components/common/EmptyState";
import Pagination from "@/components/common/Pagination";
import BackButton from "@/components/common/BackButton";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User, Restaurant } from "@/models";
import { listReviews } from "@/services/review.service";
import { formatDate, plain } from "@/utils";

export default async function ReviewerProfile({ params, searchParams }) {
  const [{ id }, { page }] = await Promise.all([params, searchParams]);
  await connectDB();
  const user = mongoose.isValidObjectId(id) && (await User.findOne({ _id: id, role: "reviewer", suspended: false }).select("name bio avatar createdAt").lean());
  if (!user) notFound();
  const viewer = await getCurrentUser();
  const visible = await Restaurant.distinct("_id", { status: "approved" });
  const result = await listReviews({ user: user._id, restaurant: { $in: visible } }, { page }, viewer);
  const restaurants = await Restaurant.find({ _id: { $in: result.items.map((r) => r.restaurant) } }).select("name slug").lean();
  const reviews = plain(result.items.map((r) => ({ ...r, restaurant: restaurants.find((x) => String(x._id) === String(r.restaurant)) })));
  return (
    <div className="container-page max-w-3xl space-y-4 py-8">
      <BackButton label="Back" fallback="/explore" />
      <div className="flex items-center gap-4">
        <SmartImage src={user.avatar} alt={user.name} sizes="80px" className="h-16 w-16 rounded-full" />
        <div>
          <h1 className="text-2xl">{user.name}</h1>
          <p className="text-sm text-stone-500">Member since {formatDate(user.createdAt)} · {result.total} reviews</p>
        </div>
      </div>
      <p>{user.bio}</p>
      {!reviews.length && <EmptyState title="No reviews yet" />}
      {reviews.map((r) => <ReviewCard key={r._id} review={r} viewer={viewer} showRestaurant />)}
      <Pagination page={result.page} pages={result.pages} path={`/reviewers/${id}`} />
    </div>
  );
}
