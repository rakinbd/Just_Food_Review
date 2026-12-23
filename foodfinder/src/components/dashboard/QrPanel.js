"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/utils/client";

/** Keep this open on a counter screen; the code renews before it expires. */
export default function QrPanel({ restaurantId }) {
  const [code, setCode] = useState(null);
  const [active, setActive] = useState(false);
  const refresh = useCallback(() => apiRequest(`/api/restaurants/${restaurantId}/qr`).then(setCode).catch((e) => {
    toast.error(e.message);
    setActive(false);
  }), [restaurantId]);

  useEffect(() => {
    if (!active) return;
    refresh();
    const timer = setInterval(refresh, 90_000);
    return () => clearInterval(timer);
  }, [active, refresh]);

  if (!active) return <button className="btn-secondary" onClick={() => setActive(true)}>Show check-in QR</button>;
  return (
    <div className="w-full">
      {code && <div className="mx-auto max-w-56" data-url={code.url} dangerouslySetInnerHTML={{ __html: code.svg }} />}
      <p className="text-center text-xs text-stone-500">Customers scan this to verify their visit. It changes automatically.</p>
    </div>
  );
}
