import apiClient from '../client';

/**
 * Get restaurant menu
 * @param {string} restaurantId - Restaurant UUID
 * @returns {Promise<Object>} - API response
 */
export async function getRestaurantMenu(restaurantId) {
    const response = await apiClient.get(`/restaurants/${restaurantId}/menu`);
    return response.data;
}

/**
 * Get restaurant detail
 * @param {string} restaurantId - Restaurant UUID
 * @returns {Promise<Object>} - API response
 */
export async function getRestaurantDetail(restaurantId) {
    const response = await apiClient.get(`/restaurants/${restaurantId}`);
    return response.data;
}
