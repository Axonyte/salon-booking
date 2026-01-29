import { useCustomerGallery } from './useCustomerGallery';
import { useSignedUrl } from '../useSignedUrl';

export const useGalleryFirstImage = (branchId: string, fallbackImage?: string | any) => {
    const { data: galleryItems, isLoading: isGalleryLoading } = useCustomerGallery(branchId);

    const firstGalleryImageKey = (galleryItems && galleryItems.length > 0)
        ? galleryItems[0].imageKey
        : null;

    // If we have a gallery image key, we fetch its signed URL
    const { data: signedGalleryUrl, isLoading: isSigningLoading } = useSignedUrl(firstGalleryImageKey);

    // Final logic: 
    // 1. If we have a signed gallery URL, use it.
    // 2. Otherwise, use the fallback image from props.
    // Use the .src if it's already a full URL in galleryItems (though we usually want to re-sign for fresh expiry)
    const displayImage = signedGalleryUrl || (firstGalleryImageKey ? galleryItems?.[0]?.src : fallbackImage);

    return {
        displayImage,
        isLoading: isGalleryLoading || (!!firstGalleryImageKey && isSigningLoading),
        galleryItems
    };
};

export default useGalleryFirstImage;
