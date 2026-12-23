import Link from "next/link";

export default function Section({ title, href, children }) {
  return (
    <section className="container-page mt-14">
      <div className="mb-5 flex items-end justify-between">
        <h2 className="text-2xl">{title}</h2>
        {href && <Link href={href} className="text-sm font-medium text-brand">View all</Link>}
      </div>
      {children}
    </section>
  );
}
