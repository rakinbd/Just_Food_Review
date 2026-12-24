import { Clock, MapPin, Phone, Wallet } from "lucide-react";
import { PRICE_RANGES, WEEKDAYS } from "@/constants";

export default function RestaurantInfo({ restaurant: r }) {
  const price = PRICE_RANGES[(r.priceRange || 2) - 1] || PRICE_RANGES[1];
  const hoursText =
    r.additionalInfo && r.additionalInfo.toLowerCase().includes("hours:")
      ? r.additionalInfo.replace(/^hours:\s*/i, "")
      : `${r.openingTime} – ${r.closingTime}${r.closedDay >= 0 ? ` · Closed ${WEEKDAYS[r.closedDay]}s` : ""}`;

  const rows = [
    [MapPin, `${r.address}${r.city ? `, ${r.city}` : ""}`],
    [Clock, hoursText],
    [Wallet, `${price.label} (${price.symbol})`],
    ...(r.phone ? [[Phone, r.phone, `tel:${r.phone}`]] : []),
  ];

  return (
    <aside className="card h-fit overflow-hidden lg:sticky lg:top-20">
      <ul className="space-y-3 p-5 text-sm">
        {rows.map(([Icon, text, href]) => (
          <li key={text} className="flex gap-2.5">
            <Icon size={16} className="mt-0.5 shrink-0 text-brand" />
            {href ? (
              <a href={href} className="hover:text-brand">
                {text}
              </a>
            ) : (
              <span>{text}</span>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}
