import { useQuery } from '@tanstack/react-query';
import { getBranchBarbers } from '../../services/branches';

export const useCustomerBarbers = (branchId: string) => {
    return useQuery({
        queryKey: ['branchBarbers', branchId],
        queryFn: () => getBranchBarbers(branchId),
        enabled: !!branchId,
    });
};

export default useCustomerBarbers;
