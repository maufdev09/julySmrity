"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import mapboxgl from "mapbox-gl";
import { ExternalLink } from "lucide-react";
import { useMartyrStore } from "@/hooks/use-martyr-store";
import { formatDate } from "@/lib/utils";
import type { Martyr } from "@/types/martyr";

type Props = {
  martyrs: Martyr[];
  heightClass?: string;
  interactive?: boolean;
};

const bangladeshBounds: [[number, number], [number, number]] = [
  [88.0, 20.4],
  [92.9, 26.8]
];

export function MartyrsMap({ martyrs, heightClass = "h-[66vh] min-h-[460px]", interactive = true }: Props) {
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const setSelected = useMartyrStore((state) => state.setSelected);
  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const center = useMemo<[number, number]>(() => {
    if (!martyrs.length) return [90.3563, 23.685];
    const lng = martyrs.reduce((sum, item) => sum + item.longitude, 0) / martyrs.length;
    const lat = martyrs.reduce((sum, item) => sum + item.latitude, 0) / martyrs.length;
    return [lng, lat];
  }, [martyrs]);

  useEffect(() => {
    if (!containerRef.current || !token || mapRef.current) return;
    mapboxgl.accessToken = token;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: "mapbox://styles/mapbox/light-v11",
      center,
      zoom: martyrs.length === 1 ? 10 : 6.4,
      maxBounds: bangladeshBounds,
      attributionControl: false,
      interactive
    });
    map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), "bottom-right");
    map.addControl(new mapboxgl.AttributionControl({ compact: true }));
    mapRef.current = map;

    martyrs.forEach((martyr) => {
      const markerElement = document.createElement("button");
      markerElement.className = "marker-pin";
      markerElement.type = "button";
      markerElement.setAttribute("aria-label", martyr.name);
      markerElement.addEventListener("click", () => setSelected(martyr));

      const popup = new mapboxgl.Popup({ offset: 22 }).setHTML(`
        <a href="/martyrs/${escapeHtml(martyr.id)}" style="display:block;width:260px;color:#111827;text-decoration:none">
          <img src="${escapeHtml(martyr.image)}" alt="" style="height:132px;width:100%;object-fit:cover" />
          <div style="padding:14px">
            <strong style="display:block;font-size:15px;margin-bottom:6px">${escapeHtml(martyr.name)}</strong>
            <span style="display:block;color:#4b5563;font-size:13px;margin-bottom:4px">${escapeHtml(martyr.location)}</span>
            <span style="display:block;color:#4b5563;font-size:13px">${formatDate(martyr.date)}</span>
          </div>
        </a>
      `);

      new mapboxgl.Marker(markerElement).setLngLat([martyr.longitude, martyr.latitude]).setPopup(popup).addTo(map);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [center, interactive, martyrs, setSelected, token]);

  if (!token) {
    return <FallbackMap martyrs={martyrs} heightClass={heightClass} />;
  }

  return <div ref={containerRef} className={`${heightClass} overflow-hidden rounded-lg border shadow-soft`} />;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[char];
  });
}

function FallbackMap({ martyrs, heightClass }: { martyrs: Martyr[]; heightClass: string }) {
  return (
    <div className={`${heightClass} relative overflow-hidden rounded-lg border bg-[radial-gradient(circle_at_40%_40%,rgba(0,106,78,0.18),transparent_20rem),linear-gradient(135deg,#ecfdf5,#fff7ed)] shadow-soft`}>
      <div className="absolute inset-0 bg-[url('https://upload.wikimedia.org/wikipedia/commons/f/f9/Bangladesh_%28orthographic_projection%29.svg')] bg-contain bg-center bg-no-repeat opacity-20" />
      <div className="relative grid h-full place-items-center p-4">
        <div className="w-full max-w-3xl rounded-lg border bg-white/82 p-5 shadow-soft backdrop-blur">
          <p className="mb-4 text-sm text-muted-foreground">Add NEXT_PUBLIC_MAPBOX_TOKEN to enable the interactive Mapbox view.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {martyrs.slice(0, 6).map((martyr) => (
              <Link key={martyr.id} href={`/martyrs/${martyr.id}`} className="flex gap-3 rounded-md border bg-white p-3 transition hover:border-primary">
                <Image src={martyr.image} alt={martyr.name} width={56} height={56} className="h-14 w-14 rounded-md object-cover" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{martyr.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{martyr.location}</span>
                  <span className="mt-1 inline-flex items-center gap-1 text-xs text-primary">
                    View profile <ExternalLink className="h-3 w-3" />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
