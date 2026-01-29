import { useQuery } from '@tanstack/react-query';
import { getBranchById, Branch } from '../../services/branches';

export const useCustomerBranch = (branchId: string) => {
    return useQuery<Branch>({
        queryKey: ['branch', branchId],
        queryFn: () => getBranchById(branchId),
        enabled: !!branchId,
    });
};

export default useCustomerBranch;
