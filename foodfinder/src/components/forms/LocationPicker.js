"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed } from "lucide-react";
import { toast } from "sonner";

const KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
const DHAKA = { lat: 23.8103, lng: 90.4125 };

function loadMaps() {
  window.mapsPromise ??= new Promise((resolve, reject) => {
    window.onMapsReady = () => resolve(window.google.maps);
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${KEY}&callback=onMapsReady&loading=async`;
    script.onerror = reject;
    document.head.append(script);
  });
  return window.mapsPromise;
}

export default function LocationPicker({ latitude, longitude, onChange }) {
  const box = useRef(null);
  const map = useRef(null);
  const [ready, setReady] = useState(false);
  const hasPoint = latitude !== "" && longitude !== "" && latitude != null;

  useEffect(() => {
    if (!KEY) return;
    let cancelled = false;
    loadMaps().then((maps) => {
      if (cancelled) return;
      const center = hasPoint ? { lat: Number(latitude), lng: Number(longitude) } : DHAKA;
      const instance = new maps.Map(box.current, { center, zoom: 14 });
      const marker = new maps.Marker({ map: instance, position: hasPoint ? center : null });
      instance.addListener("click", (e) => onChange(e.latLng.lat().toFixed(6), e.latLng.lng().toFixed(6)));
      map.current = { instance, marker };
      setReady(true);
    }).catch(() => toast.error("Google Maps could not load"));
    return () => { cancelled = true; };
    // The map is created once; later changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready || !hasPoint) return;
    const position = { lat: Number(latitude), lng: Number(longitude) };
    map.current.marker.setPosition(position);
    map.current.instance.panTo(position);
  }, [ready, hasPoint, latitude, longitude]);

  const useMyLocation = () =>
    navigator.geolocation.getCurrentPosition(
      (p) => onChange(p.coords.latitude.toFixed(6), p.coords.longitude.toFixed(6)),
      () => toast.error("Location permission was not granted"),
    );

  return (
    <fieldset className="space-y-2">
      <legend className="label">Map location</legend>
      {KEY && <div ref={box} className="h-64 w-full rounded-xl border border-stone-300" />}
      <div className="grid gap-3 sm:grid-cols-2">
        <input className="field" type="number" step="any" required placeholder="Latitude" aria-label="Latitude" value={latitude} onChange={(e) => onChange(e.target.value, longitude)} />
        <input className="field" type="number" step="any" required placeholder="Longitude" aria-label="Longitude" value={longitude} onChange={(e) => onChange(latitude, e.target.value)} />
      </div>
      <button type="button" className="btn-secondary" onClick={useMyLocation}><LocateFixed size={16} /> Use my current location</button>
    </fieldset>
  );
}
