import CategoryStrip from "@/components/restaurant/CategoryStrip";
import { connectDB } from "@/lib/mongodb";
import { listCategories } from "@/services/category.service";

export const metadata = { title: "Food categories" };

export default async function Page() {
  await connectDB();
  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-3xl">Food categories</h1>
      <CategoryStrip categories={await listCategories()} />
    </div>
  );
}
