import apiClient from '../client';

/**
 * Get restaurants based on various criteria
 * @param {Object} params - Query parameters
 * @returns {Promise<Object>} - API response
 */
export async function getRestaurants(params = {}) {
    const { page, limit, category, search, latitude, longitude, sortBy, priceRange, rating } = params;

    // 1. If searching, use search endpoint
    if (search || category) {
        const filters = {};
        if (category) filters.category = category;

        const response = await apiClient.get('/search/restaurants', {
            params: {
                q: search || '',
                filters: JSON.stringify({
                    category,
                    priceRange,
                    rating
                }),
                sort: sortBy || 'relevance',
                page: page || 1,
                limit: limit || 20
            }
        });
        return response.data;
    }

    // 2. If only location is provided, try nearby endpoint first
    if (latitude && longitude && !search && !category) {
        try {
            const response = await apiClient.get('/restaurants/nearby', {
                params: {
                    latitude,
                    longitude,
                    lat: latitude, // Alias for backend compatibility
                    lng: longitude, // Alias for backend compatibility
                    page: page || 1,
                    limit: limit || 20
                }
            });

            // If nearby results are found, return them
            const data = response.data?.data || response.data;
            const restaurants = data?.restaurants || data?.trending || (Array.isArray(data) ? data : []);

            if (restaurants.length > 0) {
                return response.data;
            }
            // If empty, fall through to default list
        } catch (error) {
            console.warn('Nearby restaurants fetch failed, falling back to all:', error);
            // Fall through to default list
        }
    }

    // 3. Default to list all restaurants
    const response = await apiClient.get('/restaurants', {
        params: {
            page: page || 1,
            limit: limit || 20,
            sortBy: sortBy || 'relevance'
        }
    });

    return response.data;
}

/**
 * Get popular/trending restaurants
 * @returns {Promise<Object>} - API response
 */
export async function getPopularRestaurants() {
    // Using /search/popular as per fullapi.md
    const response = await apiClient.get('/search/popular');
    return response.data;
}

/**
 * Get all restaurant categories
 * @returns {Promise<Object>} - API response
 */
export async function getCategories() {
    const response = await apiClient.get('/categories');
    return response.data;
}

/**
 * Get restaurant by ID
 * @param {string} id - Restaurant UUID
 * @returns {Promise<Object>} - API response
 */
export async function getRestaurantById(id) {
    const response = await apiClient.get(`/restaurants/${id}`);
    return response.data;
}

/**
 * Get restaurant menu
 * @param {string} restaurantId - Restaurant UUID
 * @returns {Promise<Object>} - API response
 */
export async function getRestaurantMenu(restaurantId) {
    const response = await apiClient.get(`/restaurants/${restaurantId}/menu`);
    return response.data;
}
