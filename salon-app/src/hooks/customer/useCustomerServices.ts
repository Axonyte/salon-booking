import { useQuery } from '@tanstack/react-query';
import { getBranchServices } from '../../services/branches';

export const useCustomerServices = (branchId: string) => {
    return useQuery({
        queryKey: ['branchServices', branchId],
        queryFn: () => getBranchServices(branchId),
        enabled: !!branchId,
    });
};

export default useCustomerServices;
