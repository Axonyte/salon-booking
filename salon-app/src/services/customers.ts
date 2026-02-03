import api from './api';

export const getCustomerProfile = async () => {
    const response = await api.get('/auth/customer/profile');
    return response.data;
};

export const updateCustomerProfile = async (data: {
    name?: string;
    email?: string;
    phone?: string;
    avatar?: string;
}) => {
    const response = await api.patch('/auth/customer/profile', data);
    return response.data;
};
