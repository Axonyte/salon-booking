"use client";
import React, { useEffect, useRef, useState } from "react";
import Button from "@/components/ui/button/Button";
import { Loader, MapPin } from "lucide-react";

interface MapPickerProps {
    initialUrl?: string;
    onSave: (url: string) => void;
    onCancel: () => void;
}

export default function MapPicker({ initialUrl, onSave, onCancel }: MapPickerProps) {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markerRef = useRef<any>(null);
    
    const [isLoading, setIsLoading] = useState(true);
    const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null);

    useEffect(() => {
        if (initialUrl) {
            const coords = parseGoogleMapsUrl(initialUrl);
            if (coords) setSelectedLocation(coords);
        }
    }, [initialUrl]);

    useEffect(() => {
        // Load Leaflet CSS and JS via CDN
        const loadLeaflet = async () => {
            if (typeof window === "undefined") return;

            // Add CSS
            if (!document.getElementById("leaflet-css")) {
                const link = document.createElement("link");
                link.id = "leaflet-css";
                link.rel = "stylesheet";
                link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
                document.head.appendChild(link);
            }

            // Add JS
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
            if (!L || !mapContainerRef.current || mapInstanceRef.current) return;

            // Fix for default marker icons when using CDN
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
                iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
                shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
            });

            const defaultPos = selectedLocation || { lat: 25.2048, lng: 55.2708 }; // Dubai default
            
            setIsLoading(false);

            const map = L.map(mapContainerRef.current).setView([defaultPos.lat, defaultPos.lng], 13);
            mapInstanceRef.current = map;

            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(map);

            const marker = L.marker([defaultPos.lat, defaultPos.lng], {
                draggable: true
            }).addTo(map);
            markerRef.current = marker;

            map.on("click", (e: any) => {
                const { lat, lng } = e.latlng;
                marker.setLatLng([lat, lng]);
                setSelectedLocation({ lat, lng });
            });

            marker.on("dragend", () => {
                const { lat, lng } = marker.getLatLng();
                setSelectedLocation({ lat, lng });
            });

            if (!selectedLocation) {
                setSelectedLocation(defaultPos);
            }
            
            // Fix for Leaflet map not rendering correctly in modals/hidden containers
            setTimeout(() => {
                map.invalidateSize();
            }, 100);
        };

        loadLeaflet();

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, []);

    const handleSave = () => {
        if (selectedLocation) {
            // We still use Google Maps URL format for saving as it's a standard link format the app expects
            const url = `https://www.google.com/maps?q=${selectedLocation.lat},${selectedLocation.lng}`;
            onSave(url);
        }
    };

    return (
        <div className="space-y-6">
            <div className="relative w-full h-[450px] rounded-2xl overflow-hidden border-4 border-white dark:border-gray-800 shadow-2xl bg-gray-50 flex items-center justify-center z-0">
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center z-[1000] bg-gray-50/80 backdrop-blur-sm">
                        <div className="text-center">
                            <Loader className="mx-auto h-12 w-12 animate-spin text-brand-500 mb-4" />
                            <p className="text-base text-gray-900 font-black tracking-tight uppercase">Loading OpenStreetMap...</p>
                        </div>
                    </div>
                )}
                <div ref={mapContainerRef} className="w-full h-full" style={{ minHeight: '400px' }} />
            </div>
            
            <div className="bg-brand-50/50 p-4 rounded-2xl border border-brand-100 flex items-start gap-4">
                <div className="h-10 w-10 rounded-xl bg-brand-500 text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-brand-500/20">
                    <MapPin size={20} strokeWidth={3} />
                </div>
                <div>
                    <h5 className="font-black text-gray-900 text-sm uppercase tracking-wider">Map selection (Free)</h5>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed">You are using OpenStreetMap. Click the map or drag the marker to set the location. No API key required.</p>
                </div>
            </div>

            <div className="flex gap-4">
                <Button variant="outline" className="w-full !rounded-xl h-12 font-bold" onClick={onCancel}>
                    Cancel
                </Button>
                <Button className="w-full !rounded-xl h-12 font-bold shadow-xl shadow-brand-500/20" onClick={handleSave} disabled={isLoading || !selectedLocation}>
                    Set New Location
                </Button>
            </div>
            
            {/* Custom z-index fix for Leaflet markers in modals */}
            <style dangerouslySetInnerHTML={{ __html: `
                .leaflet-pane { z-index: 0 !important; }
                .leaflet-top, .leaflet-bottom { z-index: 1 !important; }
                .leaflet-control-zoom { border: none !important; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1) !important; border-radius: 12px !important; overflow: hidden; }
                .leaflet-bar a { background: white !important; color: #111 !important; border: 1px solid #f1f1f1 !important; }
                .leaflet-marker-icon { filter: drop-shadow(0 5px 5px rgba(0,0,0,0.2)); }
            `}} />
        </div>
    );
}

function parseGoogleMapsUrl(url: string) {
    try {
        const qMatch = url.match(/q=([-.\d]+),([-.\d]+)/);
        if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
        
        const atMatch = url.match(/@([-.\d]+),([-.\d]+)/);
        if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
        
        const searchMatch = url.match(/query=([-.\d]+),([-.\d]+)/);
        if (searchMatch) return { lat: parseFloat(searchMatch[1]), lng: parseFloat(searchMatch[2]) };
    } catch (e) {}
    return null;
}
