import apiClient from '../client';

/**
 * Adds an item to the server-side cart
 * @param {string} menuItemId - ID of the menu item
 * @param {number} quantity - Quantity to add
 * @returns {Promise}
 */
export const addItemToCartApi = async (menuItemId, quantity) => {
    try {
        const response = await apiClient.post('/cart/items', { menuItemId, quantity });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Updates a cart item on the server
 * @param {string} itemId - ID of the item (UUID from backend)
 * @param {number} quantity - New quantity
 * @returns {Promise}
 */
export const updateCartItemApi = async (itemId, quantity) => {
    try {
        const response = await apiClient.put(`/cart/items/${itemId}`, { quantity });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Removes an item from the server-side cart
 * @param {string} itemId - ID of the item
 * @returns {Promise}
 */
export const removeCartItemApi = async (itemId) => {
    try {
        const response = await apiClient.delete(`/cart/items/${itemId}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Clears the server-side cart
 * @returns {Promise}
 */
export const clearCartApi = async () => {
    try {
        const response = await apiClient.delete('/cart/clear');
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Fetches the current cart from the server
 * @returns {Promise}
 */
export const fetchCartApi = async () => {
    try {
        const response = await apiClient.get('/cart');
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Validates the current cart items with the server
 * @param {Array} items - List of cart items {menuItemId, quantity}
 * @returns {Promise}
 */
export const validateCart = async (items) => {
    try {
        const response = await apiClient.post('/cart/validate', {
            items: items.map(item => ({
                menuItemId: item.menuItemId,
                quantity: item.quantity
            }))
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

/**
 * Applies a coupon code to the current cart total
 * @param {string} code - The coupon code
 * @param {number} cartTotal - Current subtotal
 * @returns {Promise}
 */
export const applyCouponApi = async (code, cartTotal) => {
    try {
        const response = await apiClient.post('/cart/apply-coupon', {
            code,
            total: cartTotal
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};
