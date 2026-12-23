export default function StatCards({ stats }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
      {stats.map(([label, value]) => (
        <div key={label} className="card p-4">
          <dt className="text-xs text-stone-500">{label}</dt>
          <dd className="mt-1 text-2xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
