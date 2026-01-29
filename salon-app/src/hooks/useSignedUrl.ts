import { useQuery } from '@tanstack/react-query';
import { getSignedUrl } from '../services/storage';

export const useSignedUrl = (key: string | null | undefined) => {
    return useQuery({
        queryKey: ['signedUrl', key],
        queryFn: () => getSignedUrl(key!),
        enabled: !!key && (key.startsWith('http') === false), // Only sign if it's a key, not a full URL
    });
};

export default useSignedUrl;
