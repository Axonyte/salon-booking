"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader, MapPin } from "lucide-react";
import { parseGoogleMapsUrl } from "@/components/common/mapUtils";

interface MapViewerProps {
    mapsUrl?: string | null;
    className?: string;
}

export default function MapViewer({ mapsUrl, className = "" }: MapViewerProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markerRef = useRef<any>(null);

    const coords = useMemo(() => (mapsUrl ? parseGoogleMapsUrl(mapsUrl) : null), [mapsUrl]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!coords) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);

        const loadLeaflet = async () => {
            if (typeof window === "undefined") return;

            if (!document.getElementById("leaflet-css")) {
                const link = document.createElement("link");
                link.id = "leaflet-css";
                link.rel = "stylesheet";
                link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                document.head.appendChild(link);
            }

            if (!document.getElementById("leaflet-js")) {
                const script = document.createElement("script");
                script.id = "leaflet-js";
                script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
                script.onload = initializeMap;
                document.head.appendChild(script);
            } else if ((window as any).L) {
                initializeMap();
            }
        };

        const initializeMap = () => {
            const L = (window as any).L;
            if (!L || !mapContainerRef.current) return;

            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markerRef.current = null;
            }

            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
                iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
                shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
            });

            const map = L.map(mapContainerRef.current).setView([coords.lat, coords.lng], 15);
            mapInstanceRef.current = map;

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            }).addTo(map);

            const marker = L.marker([coords.lat, coords.lng]).addTo(map);
            markerRef.current = marker;

            setIsLoading(false);
            setTimeout(() => map.invalidateSize(), 100);
        };

        loadLeaflet();

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markerRef.current = null;
            }
        };
    }, [coords?.lat, coords?.lng]);

    if (!mapsUrl) {
        return (
            <div
                className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/30 min-h-[280px] ${className}`}
            >
                <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 shadow-lg text-gray-300 mb-4">
                    <MapPin size={40} />
                </div>
                <p className="text-sm font-medium text-gray-500">No location set</p>
                <p className="text-xs text-gray-400 mt-1 px-8 text-center">
                    Use Update location to place this branch on the map.
                </p>
            </div>
        );
    }

    if (!coords) {
        return (
            <div
                className={`flex flex-col items-center justify-center rounded-2xl border border-gray-200 dark:border-gray-700 bg-amber-50/50 dark:bg-amber-950/20 min-h-[280px] ${className}`}
            >
                <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    Could not read coordinates from the saved link.
                </p>
                <p className="text-xs text-amber-700/80 dark:text-amber-300/80 mt-2 px-6 text-center">
                    Update the location using the map picker to fix this.
                </p>
            </div>
        );
    }

    return (
        <div className={`relative w-full rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-800 shadow-lg bg-gray-50 min-h-[280px] ${className}`}>
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center z-[1000] bg-gray-50/90 dark:bg-gray-900/80 backdrop-blur-sm">
                    <div className="text-center">
                        <Loader className="mx-auto h-10 w-10 animate-spin text-brand-500 mb-3" />
                        <p className="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wide">
                            Loading map…
                        </p>
                    </div>
                </div>
            )}
            <div ref={mapContainerRef} className="w-full h-full min-h-[280px] z-0" />
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                .leaflet-pane { z-index: 0 !important; }
                .leaflet-top, .leaflet-bottom { z-index: 1 !important; }
                .leaflet-control-zoom { border: none !important; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1) !important; border-radius: 12px !important; overflow: hidden; }
                .leaflet-bar a { background: white !important; color: #111 !important; border: 1px solid #f1f1f1 !important; }
            `,
                }}
            />
        </div>
    );
}
