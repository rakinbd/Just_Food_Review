export default function Loading() {
  return (
    <div className="container-page grid animate-pulse gap-5 py-10 sm:grid-cols-3" aria-label="Loading">
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="h-60 rounded-2xl bg-stone-200" />)}
    </div>
  );
}
