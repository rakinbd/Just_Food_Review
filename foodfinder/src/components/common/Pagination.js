import Link from "next/link";

export default function Pagination({ page, pages, params = {}, path }) {
  if (pages <= 1) return null;
  const href = (n) => `${path}?${new URLSearchParams({ ...params, page: n })}`;
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3 text-sm">
      {page > 1 && <Link className="btn-secondary" href={href(page - 1)}>Previous</Link>}
      <span className="text-stone-500">Page {page} of {pages}</span>
      {page < pages && <Link className="btn-secondary" href={href(page + 1)}>Next</Link>}
    </nav>
  );
}
