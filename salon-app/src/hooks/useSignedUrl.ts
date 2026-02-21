import { useQuery } from '@tanstack/react-query';
import { getSignedUrl } from '../services/storage';

export const useSignedUrl = (key: string | null) => {
    return useQuery({
        queryKey: ['signed-url', key],
        queryFn: async () => {
            if (!key) return null;
            // If it's already a full URL or blob, just return it
            if (key.startsWith('http') || key.startsWith('blob:') || key.startsWith('file:')) return key;

            const result = await getSignedUrl(key);
            return result.url;
        },
        enabled: !!key,
        staleTime: 1000 * 60 * 14, // 14 minutes (just under 15 min limit)
        gcTime: 1000 * 60 * 15,
    });
};
