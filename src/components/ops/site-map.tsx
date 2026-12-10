import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
interface Props {
  lat: number | null;
  lng: number | null;
  radius: number;
  onMove?: (lat: number, lng: number) => void;
  captured?: { lat: number; lng: number } | undefined;
}
export default function SiteMap({ lat, lng, radius, onMove, captured }: Props) {
  const div = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const circle = useRef<L.Circle | null>(null);
  const move = useRef(onMove);
  move.current = onMove;
  useEffect(() => {
    if (!div.current) return;
    const centre: L.LatLngExpression = [lat ?? 51.27, lng ?? 0.52];
    const instance = L.map(div.current).setView(centre, 15);
    map.current = instance;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(instance);
    const icon = L.divIcon({
      className: "ops-map-pin",
      html: "<span></span>",
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
    const pin = L.marker(centre, { draggable: Boolean(move.current), icon }).addTo(instance);
    marker.current = pin;
    circle.current = L.circle(centre, { radius }).addTo(instance);
    pin.on("dragend", () => {
      const pos = pin.getLatLng();
      move.current?.(pos.lat, pos.lng);
      circle.current?.setLatLng(pos);
    });
    if (captured)
      L.circleMarker([captured.lat, captured.lng], { radius: 7 })
        .addTo(instance)
        .bindPopup("Clock-in location");
    const handle = setTimeout(() => instance.invalidateSize(), 150);
    return () => {
      clearTimeout(handle);
      instance.remove();
      map.current = null;
    };
  }, []);
  useEffect(() => {
    if (lat === null || lng === null) return;
    marker.current?.setLatLng([lat, lng]);
    circle.current?.setLatLng([lat, lng]).setRadius(radius);
    map.current?.setView([lat, lng]);
  }, [lat, lng, radius]);
  return <div ref={div} className="map-surface" aria-label="Site map" />;
}
