import apiClient from '../client';

/**
 * Search for restaurants based on query and filters
 * @param {string} query - Search query
 * @param {Object} filters - Search filters
 * @returns {Promise<Object>} - API response
 */
export async function searchRestaurants(query, filters = {}) {
    const {
        sortBy = 'relevance',
        priceRange = [],
        cuisines = [],
        minRating = 0,
        maxDeliveryTime = 60,
        freeDeliveryOnly = false
    } = filters;

    const response = await apiClient.get('/search/restaurants', {
        params: {
            q: query,
            sortBy,
            priceRange: priceRange.join(','),
            cuisines: cuisines.join(','),
            rating: minRating,
            maxDeliveryTime,
            freeDelivery: freeDeliveryOnly
        }
    });

    return response.data;
}

/**
 * Get search suggestions based on query
 * @param {string} query - Search query
 * @returns {Promise<Object>} - API response
 */
export async function getSuggestions(query) {
    const response = await apiClient.get('/search/suggestions', {
        params: { q: query }
    });
    return response.data;
}

/**
 * Save a search term to history
 * @param {string} searchTerm - Search term to save
 * @returns {Promise<Object>} - API response
 */
export async function saveSearchHistory(searchTerm) {
    const response = await apiClient.post('/search/save', { searchTerm });
    return response.data;
}

/**
 * Get user search history
 * @returns {Promise<Object>} - API response
 */
export async function getSearchHistory() {
    const response = await apiClient.get('/search/history');
    return response.data;
}

/**
 * Clear user search history
 * @returns {Promise<Object>} - API response
 */
export async function clearSearchHistory() {
    const response = await apiClient.delete('/search/history');
    return response.data;
}
