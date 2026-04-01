import apiClient from '../client';

const trackingApi = {
    /**
     * Get initial tracking data for an order
     * @param {string} orderId 
     * @returns {Promise}
     */
    getOrderTracking: (orderId) => {
        return apiClient.get(`/orders/${orderId}/track`);
    },

    /**
     * Get current location of a rider
     * @param {string} riderId 
     * @returns {Promise}
     */
    getRiderLocation: (riderId) => {
        return apiClient.get(`/riders/${riderId}/location`);
    },

    /**
     * Get delivery route for an order
     * @param {string} orderId 
     * @returns {Promise}
     */
    getDeliveryRoute: (orderId) => {
        return apiClient.get(`/orders/${orderId}/route`);
    }
};

export default trackingApi;
