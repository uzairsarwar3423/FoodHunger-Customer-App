import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as cartApi from '../../api/endpoints/cart';

const generateId = () => Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

// Async Thunks
export const addToCart = createAsyncThunk(
    'cart/add',
    async (item, { rejectWithValue }) => {
        try {
            const response = await cartApi.addItemToCartApi(item.menuItemId, item.quantity);
            // Return BOTH the original item and the server response (containing serverId/id)
            return {
                ...item,
                serverId: response.data?.id || response.id
            };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchCart = createAsyncThunk(
    'cart/fetch',
    async (_, { rejectWithValue }) => {
        try {
            const response = await cartApi.fetchCartApi();
            return response.data.data || response.data; // Handle { success: true, data: { ... } }
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const incrementQuantity = createAsyncThunk(
    'cart/increment',
    async (itemId, { getState, rejectWithValue }) => {
        try {
            const item = getState().cart.items.find(i => i.id === itemId);
            if (!item) throw new Error('Item not found');
            const newQuantity = item.quantity + 1;
            // Note: itemId here is the client-side ID or server-side ID.
            // If we have a serverId, we should use it. For now assuming item.id is usable or we need to find serverId.
            const serverId = item.serverId || item.id;
            await cartApi.updateCartItemApi(serverId, newQuantity);
            return itemId;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const decrementQuantity = createAsyncThunk(
    'cart/decrement',
    async (itemId, { getState, rejectWithValue }) => {
        try {
            const item = getState().cart.items.find(i => i.id === itemId);
            if (!item) throw new Error('Item not found');
            if (item.quantity <= 1) throw new Error('Cannot decrement below 1');
            const newQuantity = item.quantity - 1;
            const serverId = item.serverId || item.id;
            await cartApi.updateCartItemApi(serverId, newQuantity);
            return itemId;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const removeFromCart = createAsyncThunk(
    'cart/remove',
    async (itemId, { getState, rejectWithValue }) => {
        try {
            const item = getState().cart.items.find(i => i.id === itemId);
            const serverId = item?.serverId || itemId;
            await cartApi.removeCartItemApi(serverId);
            return itemId;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const clearCart = createAsyncThunk(
    'cart/clear',
    async (_, { rejectWithValue }) => {
        try {
            await cartApi.clearCartApi();
            return true;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const syncCartToServer = createAsyncThunk(
    'cart/sync',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { items } = getState().cart;
            if (items.length === 0) return true;

            // Fetch current server cart to see if we even need to sync
            const serverCart = await cartApi.fetchCartApi();
            const serverItems = serverCart.data?.items || serverCart.items || [];

            // Simple check: do we have the same number of items?
            // A more robust check would compare every ID and quantity
            if (serverItems.length === items.length) {
                const isMatch = items.every(localItem =>
                    serverItems.find(si => (si.menuItem?.id === localItem.menuItemId || si.menuItemId === localItem.menuItemId) && si.quantity === localItem.quantity)
                );
                if (isMatch) return true; // Already synced!
            }

            // If not matched, clear and re-add (as the backend might not have a replace-all)
            await cartApi.clearCartApi();
            for (const item of items) {
                await cartApi.addItemToCartApi(item.menuItemId, item.quantity);
            }
            return true;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);


export const reorder = createAsyncThunk(
    'cart/reorder',
    async ({ restaurant, items }, { dispatch, rejectWithValue }) => {
        try {
            await cartApi.clearCartApi();
            for (const item of items) {
                // menuItemId might be nested or named differently in order items
                const menuItemId = item.menuItemId || item.id;
                await cartApi.addItemToCartApi(menuItemId, item.quantity);
            }
            return { restaurant, items };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const initialState = {
    items: [],
    restaurant: null,
    subtotal: 0,
    deliveryFee: 0,
    tax: 0,
    discount: 0,
    total: 0,
    appliedCoupon: null,
    deliveryInstructions: '',
    isLoading: false,
    error: null
};

const calculateTotals = (state) => {
    // Subtotal
    state.subtotal = state.items.reduce((sum, item) => {
        const itemPrice = Number(item.price) || 0;
        const itemQuantity = Number(item.quantity) || 0;
        return sum + (itemPrice * itemQuantity);
    }, 0);

    // Delivery Fee (from restaurant)
    state.deliveryFee = Number(state.restaurant?.deliveryFee || 0);

    // Tax (5%)
    state.tax = parseFloat(((state.subtotal || 0) * 0.05).toFixed(2));

    // Discount
    if (state.appliedCoupon) {
        if (state.appliedCoupon.type === 'percentage') {
            let discountValue = (state.subtotal * (Number(state.appliedCoupon.value) || 0)) / 100;
            if (state.appliedCoupon.maxDiscount) {
                discountValue = Math.min(discountValue, Number(state.appliedCoupon.maxDiscount));
            }
            state.discount = parseFloat(Number(discountValue || 0).toFixed(2));
        } else {
            state.discount = Number(state.appliedCoupon.value) || 0;
        }
    } else {
        state.discount = 0;
    }

    // Total
    state.total = parseFloat(
        ((state.subtotal || 0) + (state.deliveryFee || 0) + (state.tax || 0) - (state.discount || 0)).toFixed(2)
    ) || 0;
};


const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        applyCoupon: (state, action) => {
            const coupon = action.payload;
            if (state.subtotal < coupon.minOrderValue) return;
            state.appliedCoupon = coupon;
            calculateTotals(state);
        },
        removeCoupon: (state) => {
            state.appliedCoupon = null;
            calculateTotals(state);
        },
        setDeliveryInstructions: (state, action) => {
            state.deliveryInstructions = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
            // Add to Cart
            .addCase(addToCart.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                state.isLoading = false;
                const item = action.payload;

                // Check if item with same menuId AND same customizations exists
                const existingItem = state.items.find(i =>
                    i.menuItemId === item.menuItemId &&
                    JSON.stringify(i.customizations) === JSON.stringify(item.customizations)
                );

                if (existingItem) {
                    existingItem.quantity += item.quantity;
                    // Keep the serverId if we have it
                    if (item.serverId) existingItem.serverId = item.serverId;
                } else {
                    state.items.push({
                        ...item,
                        id: generateId(),
                        // serverId is already in item from thunk
                    });
                }

                if (!state.restaurant) {
                    state.restaurant = {
                        id: item.restaurantId,
                        name: item.restaurantName,
                        logoUrl: item.restaurantLogoUrl,
                        deliveryFee: item.restaurantDeliveryFee || 0
                    };
                }
                calculateTotals(state);
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Fetch Cart
            .addCase(fetchCart.fulfilled, (state, action) => {
                state.isLoading = false;
                // Only overwrite if we got data and local cart is empty/different
                // or if we trust server as source of truth.
                // For now, let's just log or handle if needed.
                // If the app just started, we might want to populate state.items here.
                if (action.payload?.items) {
                    state.items = action.payload.items.map(item => {
                        // Backend might return nested menuItem or product object
                        const productData = item.menuItem || item.product || item.productId || {};
                        return {
                            ...item,
                            id: item.id || generateId(),
                            serverId: item.id,
                            menuItemId: item.menuItemId || productData.id || item.productId,
                            name: item.name || productData.name || 'Item',
                            price: Number(item.price || productData.price || 0),
                            quantity: Number(item.quantity || 1),
                            image: item.image || productData.image || productData.imageUrl,
                            restaurantId: item.restaurantId || productData.restaurantId || state.restaurant?.id
                        };
                    });

                    // If restaurant info is missing from state but present in items
                    if (!state.restaurant && action.payload.restaurant) {
                        state.restaurant = action.payload.restaurant;
                    } else if (!state.restaurant && state.items.length > 0) {
                        const firstItem = state.items[0];
                        state.restaurant = {
                            id: firstItem.restaurantId,
                            name: firstItem.restaurantName || 'Restaurant',
                            logoUrl: firstItem.restaurantLogoUrl,
                            deliveryFee: firstItem.restaurantDeliveryFee || 0
                        };
                    }

                    calculateTotals(state);
                }

            })
            // Increment
            .addCase(incrementQuantity.fulfilled, (state, action) => {
                const item = state.items.find(i => i.id === action.payload);
                if (item) {
                    item.quantity += 1;
                    calculateTotals(state);
                }
            })
            // Decrement
            .addCase(decrementQuantity.fulfilled, (state, action) => {
                const item = state.items.find(i => i.id === action.payload);
                if (item) {
                    if (item.quantity > 1) {
                        item.quantity -= 1;
                    } else {
                        state.items = state.items.filter(i => i.id !== action.payload);
                        if (state.items.length === 0) {
                            state.restaurant = null;
                            state.appliedCoupon = null;
                        }
                    }
                    calculateTotals(state);
                }
            })
            // Remove
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.items = state.items.filter(i => i.id !== action.payload);
                if (state.items.length === 0) {
                    state.restaurant = null;
                    state.appliedCoupon = null;
                }
                calculateTotals(state);
            })
            // Clear
            .addCase(clearCart.fulfilled, (state) => {
                state.items = [];
                state.restaurant = null;
                state.appliedCoupon = null;
                state.subtotal = 0;
                state.deliveryFee = 0;
                state.tax = 0;
                state.discount = 0;
                state.total = 0;
            })
            // Reorder
            .addCase(reorder.fulfilled, (state, action) => {
                const { restaurant, items } = action.payload;
                state.restaurant = restaurant;
                state.items = items.map(item => ({
                    ...item,
                    id: generateId(),
                    menuItemId: item.menuItemId || item.id
                }));
                state.appliedCoupon = null;
                state.deliveryInstructions = '';
                calculateTotals(state);
            });
    }
});

export const {
    applyCoupon,
    removeCoupon,
    setDeliveryInstructions
} = cartSlice.actions;

export default cartSlice.reducer;
