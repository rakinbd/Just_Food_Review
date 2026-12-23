import { Clock, Mail, MapPin, Phone, Wallet } from "lucide-react";
import { PRICE_RANGES, WEEKDAYS } from "@/constants";
import { isOpenNow } from "@/utils/hours";

export default function RestaurantInfo({ restaurant: r }) {
  const [lng, lat] = r.location.coordinates;
  const price = PRICE_RANGES[r.priceRange - 1];
  const rows = [
    [MapPin, `${r.address}, ${r.area}, ${r.city}`],
    [Clock, `${r.openingTime} – ${r.closingTime}${r.closedDay >= 0 ? ` · Closed ${WEEKDAYS[r.closedDay]}s` : ""} · ${isOpenNow(r) ? "Open now" : "Closed now"}`],
    [Wallet, `${price.label} (${price.symbol})`],
    [Phone, r.phone, `tel:${r.phone}`],
    [Mail, r.email, `mailto:${r.email}`],
  ];
  return (
    <aside className="card h-fit overflow-hidden lg:sticky lg:top-20">
      <iframe title={`Map of ${r.name}`} className="h-56 w-full border-0" loading="lazy" src={`https://www.google.com/maps?q=${lat},${lng}&z=16&output=embed`} />
      <ul className="space-y-3 p-4 text-sm">
        {rows.map(([Icon, text, href]) => (
          <li key={text} className="flex gap-2"><Icon size={16} className="mt-0.5 shrink-0 text-brand" />{href ? <a href={href}>{text}</a> : <span>{text}</span>}</li>
        ))}
      </ul>
    </aside>
  );
}
