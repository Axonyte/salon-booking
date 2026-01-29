import { useQuery } from '@tanstack/react-query';
import { getBranches, Branch } from '../../services/branches';

export const useCustomerBranches = () => {
    return useQuery<Branch[]>({
        queryKey: ['branches'],
        queryFn: getBranches,
    });
};

export default useCustomerBranches;
