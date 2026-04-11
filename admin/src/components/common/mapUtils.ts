export function parseGoogleMapsUrl(url: string): { lat: number; lng: number } | null {
    try {
        const qMatch = url.match(/q=([-.\d]+),([-.\d]+)/);
        if (qMatch) return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };

        const atMatch = url.match(/@([-.\d]+),([-.\d]+)/);
        if (atMatch) return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };

        const searchMatch = url.match(/query=([-.\d]+),([-.\d]+)/);
        if (searchMatch) return { lat: parseFloat(searchMatch[1]), lng: parseFloat(searchMatch[2]) };
    } catch {
        /* ignore */
    }
    return null;
}
