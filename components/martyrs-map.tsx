"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMartyrStore } from "@/hooks/use-martyr-store";
import { formatDate } from "@/lib/utils";
import type { Martyr } from "@/types/martyr";

type Props = {
  martyrs: Martyr[];
  heightClass?: string;
  interactive?: boolean;
};

const bangladeshBounds: [[number, number], [number, number]] = [
  [20.4, 88.0],
  [26.8, 92.9]
];

const leafletCssUrl = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const leafletScriptUrl = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";

type LeafletMap = {
  remove: () => void;
  setView: (center: [number, number], zoom: number) => LeafletMap;
  fitBounds: (bounds: Array<[number, number]>, options?: Record<string, unknown>) => LeafletMap;
};

type LeafletMarker = {
  bindPopup: (html: string) => LeafletMarker;
  on: (event: string, handler: () => void) => LeafletMarker;
  addTo: (map: LeafletMap) => LeafletMarker;
};

type LeafletApi = {
  map: (element: HTMLElement, options: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, options: Record<string, unknown>) => { addTo: (map: LeafletMap) => void };
  divIcon: (options: Record<string, unknown>) => unknown;
  marker: (latLng: [number, number], options: Record<string, unknown>) => LeafletMarker;
};

declare global {
  interface Window {
    L?: LeafletApi;
  }
}

export function MartyrsMap({ martyrs, heightClass = "h-[66vh] min-h-[460px]", interactive = true }: Props) {
  const mapRef = useRef<LeafletMap | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [leafletReady, setLeafletReady] = useState(false);
  const setSelected = useMartyrStore((state) => state.setSelected);

  const center = useMemo<[number, number]>(() => {
    if (!martyrs.length) return [23.685, 90.3563];
    const lng = martyrs.reduce((sum, item) => sum + item.longitude, 0) / martyrs.length;
    const lat = martyrs.reduce((sum, item) => sum + item.latitude, 0) / martyrs.length;
    return [lat, lng];
  }, [martyrs]);

  useEffect(() => {
    if (window.L) {
      setLeafletReady(true);
      return;
    }

    if (!document.querySelector(`link[href="${leafletCssUrl}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = leafletCssUrl;
      document.head.appendChild(link);
    }

    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${leafletScriptUrl}"]`);
    if (existingScript) {
      existingScript.addEventListener("load", () => setLeafletReady(true), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = leafletScriptUrl;
    script.async = true;
    script.onload = () => setLeafletReady(true);
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    const L = window.L;
    if (!containerRef.current || !leafletReady || !L) return;

    const map = L.map(containerRef.current, {
      center,
      zoom: martyrs.length === 1 ? 10 : 6.4,
      maxBounds: bangladeshBounds,
      scrollWheelZoom: interactive,
      dragging: interactive,
      doubleClickZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      touchZoom: interactive,
      zoomControl: interactive
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    martyrs.forEach((martyr) => {
      const marker = L.marker([martyr.latitude, martyr.longitude], {
        icon: L.divIcon({
          className: "",
          html: `<button class="marker-pin" type="button" aria-label="${escapeHtml(martyr.name)}"></button>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          popupAnchor: [0, -14]
        })
      });

      marker
        .on("click", () => setSelected(martyr))
        .bindPopup(`
        <a href="/martyrs/${escapeHtml(martyr.id)}" style="display:block;width:260px;color:#111827;text-decoration:none">
          <img src="${escapeHtml(martyr.image)}" alt="" style="height:132px;width:100%;object-fit:cover" />
          <div style="padding:14px">
            <strong style="display:block;font-size:15px;margin-bottom:6px">${escapeHtml(martyr.name)}</strong>
            <span style="display:block;color:#4b5563;font-size:13px;margin-bottom:4px">${escapeHtml(martyr.location)}</span>
            <span style="display:block;color:#4b5563;font-size:13px">${formatDate(martyr.date)}</span>
          </div>
        </a>
      `)
        .addTo(map);
    });

    if (martyrs.length > 1) {
      map.fitBounds(
        martyrs.map((martyr) => [martyr.latitude, martyr.longitude]),
        { padding: [36, 36], maxZoom: 9 }
      );
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [center, interactive, leafletReady, martyrs, setSelected]);

  return (
    <div className={`${heightClass} overflow-hidden rounded-lg border shadow-soft`}>
      <div ref={containerRef} className="h-full w-full bg-muted" />
    </div>
  );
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
