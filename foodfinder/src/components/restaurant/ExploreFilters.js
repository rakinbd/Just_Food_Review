import Link from "next/link";
import { PRICE_RANGES, SORTS } from "@/constants";

/** A plain GET form, so every filtered view has a shareable URL. */
export default function ExploreFilters({ params, categories }) {
  const select = (name, label, options) => (
    <label className="label">
      {label}
      <select name={name} defaultValue={params[name] || ""} className="field">
        <option value="">Any</option>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
  const input = (name, label) => <label className="label">{label}<input name={name} defaultValue={params[name] || ""} className="field" /></label>;
  return (
    <form action="/explore" className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
      {input("q", "Restaurant or dish")}
      {input("location", "Area or address")}
      {input("city", "City")}
      {select("category", "Category", categories.map((c) => [c.slug, c.name]))}
      {select("rating", "Minimum rating", [[4, "4★ and up"], [3, "3★ and up"], [2, "2★ and up"]])}
      {select("price", "Price", PRICE_RANGES.map((p) => [p.value, p.label]))}
      {select("open", "Opening status", [["open", "Open now"], ["closed", "Closed now"]])}
      {select("sort", "Sort by", SORTS.map((s) => [s.value, s.label]))}
      {params.lat && params.lng && <><input type="hidden" name="lat" value={params.lat} /><input type="hidden" name="lng" value={params.lng} /></>}
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
        <button className="btn-primary">Apply filters</button>
        <Link href="/explore" className="btn-secondary">Clear</Link>
      </div>
    </form>
  );
}
