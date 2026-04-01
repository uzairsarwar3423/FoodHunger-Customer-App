import apiClient from '../client';

export const orderApi = {
    createOrder: async (orderData) => {
        const response = await apiClient.post('/orders', orderData);
        return response.data;
    },
    getOrders: async (params) => {
        const response = await apiClient.get('/orders', { params });
        return response.data;
    },
    getOrderDetail: async (id) => {
        const response = await apiClient.get(`/orders/${id}`);
        return response.data;
    },
    cancelOrder: async (id, reason) => {
        const response = await apiClient.put(`/orders/${id}/cancel`, { reason });
        return response.data;
    },
    getActiveOrders: async () => {
        const response = await apiClient.get('/orders/active');
        return response.data;
    },
    getOrderStats: async () => {
        const response = await apiClient.get('/orders/stats');
        return response.data;
    },
    createReview: async (restaurantId, reviewData) => {
        const response = await apiClient.post(`/restaurants/${restaurantId}/reviews`, reviewData);
        return response.data;
    },
};

export default orderApi;
