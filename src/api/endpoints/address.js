import apiClient from '../client';

export const addressApi = {
    getAddresses: async () => {
        const response = await apiClient.get('/users/addresses');
        return response.data;
    },
    addAddress: async (addressData) => {
        const response = await apiClient.post('/users/addresses', addressData);
        return response.data;
    },
    getAddressById: async (id) => {
        const response = await apiClient.get(`/users/addresses/${id}`);
        return response.data;
    },
    updateAddress: async (id, addressData) => {
        const response = await apiClient.put(`/users/addresses/${id}`, addressData);
        return response.data;
    },
    deleteAddress: async (id) => {
        const response = await apiClient.delete(`/users/addresses/${id}`);
        return response.data;
    },
    setDefaultAddress: async (id) => {
        const response = await apiClient.put(`/users/addresses/${id}/default`);
        return response.data;
    },
};

export default addressApi;
