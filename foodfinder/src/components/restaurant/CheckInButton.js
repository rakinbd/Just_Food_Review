"use client";

import { toast } from "sonner";
import { useAction } from "@/hooks/useAction";

export default function CheckInButton({ token }) {
  const { run, pending } = useAction();
  const checkIn = () =>
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => run("/api/check-in", { body: { token, latitude: coords.latitude, longitude: coords.longitude } }),
      () => toast.error("Location access is required to verify your visit"),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  return <button className="btn-primary" disabled={pending} onClick={checkIn}>Check in now</button>;
}
