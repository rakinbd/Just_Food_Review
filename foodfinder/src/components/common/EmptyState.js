import Link from "next/link";

export default function EmptyState({ title, message, href, action }) {
  return (
    <div className="card border-dashed p-10 text-center text-ink">
      <p className="font-medium">{title}</p>
      {message && <p className="mt-1 text-sm text-stone-500">{message}</p>}
      {href && <Link href={href} className="btn-primary mt-4">{action}</Link>}
    </div>
  );
}
