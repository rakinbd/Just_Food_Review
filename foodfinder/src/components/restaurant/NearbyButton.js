"use client";

import { useRouter } from "next/navigation";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";

/** Location is requested only on click, used for this search, and never stored. */
export default function NearbyButton() {
  const router = useRouter();
  const find = () =>
    navigator.geolocation.getCurrentPosition(
      (p) => router.push(`/explore?lat=${p.coords.latitude.toFixed(3)}&lng=${p.coords.longitude.toFixed(3)}&sort=nearest`),
      () => toast.error("Allow location access to find nearby restaurants"),
    );
  return <button type="button" className="btn-secondary" onClick={find}><LocateFixed size={16} /> Find restaurants near me</button>;
}
