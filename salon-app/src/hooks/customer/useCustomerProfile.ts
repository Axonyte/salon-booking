import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getCustomerProfile, updateCustomerProfile } from '../../services/customers';

export const useCustomerProfile = () => {
    return useQuery({
        queryKey: ['customerProfile'],
        queryFn: getCustomerProfile,
    });
};

export const useUpdateCustomerProfile = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateCustomerProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['customerProfile'] });
        },
    });
};

export default useCustomerProfile;
