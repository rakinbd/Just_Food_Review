import Link from "next/link";
import SmartImage from "@/components/common/SmartImage";

export default function CategoryStrip({ categories }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {categories.map((c) => (
        <Link key={c.slug} href={`/categories/${c.slug}`} className="card flex min-h-32 flex-col items-center justify-center rounded-2xl p-4 text-center text-ink shadow-sm transition hover:-translate-y-1 hover:border-[#ff7a1a] hover:shadow-lg">
          <SmartImage src={c.image} alt={c.name} sizes="80px" className="h-16 w-16 rounded-full" />
          <span className="mt-3 text-sm font-bold">{c.name}</span>
        </Link>
      ))}
    </div>
  );
}
