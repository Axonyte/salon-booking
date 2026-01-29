import { useQuery } from '@tanstack/react-query';
import { getBranchGallery } from '../../services/branches';

export const useCustomerGallery = (branchId: string) => {
    return useQuery({
        queryKey: ['branchGallery', branchId],
        queryFn: () => {
            return getBranchGallery(branchId);
        },
    });
};

export default useCustomerGallery;
