import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import orderApi from '../../api/endpoints/order';
import { clearCart, syncCartToServer } from './cartSlice';

export const placeOrder = createAsyncThunk(
    'order/place',
    async (orderData, { dispatch, rejectWithValue }) => {
        try {
            // Ensure cart is synchronized on the server before creating order
            // Our smart sync will skip extra API calls if already in sync
            await dispatch(syncCartToServer()).unwrap();

            const response = await orderApi.createOrder(orderData);
            await dispatch(clearCart()).unwrap();
            return response.data.data || response.data; // Handle { success: true, data: { ... } }


        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchOrders = createAsyncThunk(
    'order/fetchAll',
    async (params, { rejectWithValue }) => {
        try {
            const response = await orderApi.getOrders(params);
            return response.data.data || response.data; // Handle { success: true, data: { orders, pagination } }
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchOrderDetail = createAsyncThunk(
    'order/fetchDetail',
    async (orderId, { rejectWithValue }) => {
        try {
            const response = await orderApi.getOrderDetail(orderId);
            return response.data.data || response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchActiveOrders = createAsyncThunk(
    'order/fetchActive',
    async (_, { rejectWithValue }) => {
        try {
            const response = await orderApi.getActiveOrders();
            const data = response.data?.data || response.data || [];
            return Array.isArray(data) ? data : (data.orders || []);
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const cancelOrder = createAsyncThunk(
    'order/cancel',
    async ({ orderId, reason }, { rejectWithValue }) => {
        try {
            const response = await orderApi.cancelOrder(orderId, reason);
            return response.data.data || response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const rateOrder = createAsyncThunk(
    'order/rate',
    async ({ restaurantId, reviewData }, { rejectWithValue }) => {
        try {
            const response = await orderApi.createReview(restaurantId, reviewData);
            return response.data.data || response.data;
            // Success response likely { success: true, data: reviewObject }
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const normalizeOrder = (order) => {
    if (!order) return order;
    const rawItems = order.items || order.orderItems || order.order_items || [];
    return {
        ...order,
        subtotal: Number(order.subtotal || order.subTotal || order.item_total || 0),
        tax: Number(order.tax || order.tax_amount || 0),
        deliveryFee: Number(order.deliveryFee || order.delivery_fee || 0),
        discount: Number(order.discount || order.discount_amount || 0),
        total: Number(order.total || order.totalAmount || order.total_amount || 0),
        items: rawItems.map(item => {
            const productData = item.menuItem || item.menu_item || item.product || item.dish || item.productId || {};
            return {
                ...item,
                name: item.name || productData.name || item.itemName || 'Item',
                price: Number(item.price || productData.price || 0),
                quantity: Number(item.quantity || 1)
            };
        })
    };
};




const orderSlice = createSlice({
    name: 'order',
    initialState: {
        currentOrder: null,
        orders: [],
        pagination: {
            page: 1,
            limit: 20,
            total: 0,
            hasMore: true
        },
        isPlacingOrder: false,
        isLoading: false,
        error: null,
    },
    reducers: {
        clearCurrentOrder: (state) => {
            state.currentOrder = null;
        },
        clearOrderError: (state) => {
            state.error = null;
        },
        updateOrderStatus: (state, action) => {
            const { orderId, status } = action.payload;
            if (state.currentOrder?.id === orderId) {
                state.currentOrder.status = status;
            }
            const index = state.orders.findIndex((o) => o.id === orderId);
            if (index !== -1) {
                state.orders[index].status = status;
            }
        },
        updateRiderLocation: (state, action) => {
            const { orderId, location } = action.payload;
            if (state.currentOrder?.id === orderId) {
                state.currentOrder.riderLocation = location;
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Place Order
            .addCase(placeOrder.pending, (state) => {
                state.isPlacingOrder = true;
                state.error = null;
            })
            .addCase(placeOrder.fulfilled, (state, action) => {
                state.isPlacingOrder = false;
                const normalizedOrder = normalizeOrder(action.payload);
                state.currentOrder = normalizedOrder;
                // Add to orders list if appropriate
                if (Array.isArray(state.orders)) {
                    state.orders.unshift(normalizedOrder);
                }
            })
            .addCase(placeOrder.rejected, (state, action) => {
                state.isPlacingOrder = false;
                state.error = action.payload;
            })
            // Fetch Orders
            .addCase(fetchOrders.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.isLoading = false;
                if (action.payload) {
                    const payload = action.payload;
                    const data = payload.data || payload;
                    const rawOrders = data.orders || (Array.isArray(data) ? data : []);
                    const normalizedOrders = rawOrders.map(normalizeOrder);

                    const pagination = data.pagination || payload.pagination || {
                        page: 1,
                        limit: normalizedOrders.length,
                        total: normalizedOrders.length,
                        hasMore: false
                    };

                    if (pagination.page === 1) {
                        state.orders = normalizedOrders;
                    } else {
                        const existingIds = new Set(state.orders.map(o => o.id));
                        const newOrders = normalizedOrders.filter(o => !existingIds.has(o.id));
                        state.orders = [...state.orders, ...newOrders];
                    }
                    state.pagination = {
                        ...state.pagination,
                        ...pagination,
                        hasMore: pagination.hasMore ?? (state.orders.length < (pagination.total || state.orders.length))
                    };
                }
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Fetch Active Orders
            .addCase(fetchActiveOrders.fulfilled, (state, action) => {
                if (action.payload) {
                    const activeOrders = Array.isArray(action.payload) ? action.payload : (action.payload.orders || []);
                    const normalizedActive = activeOrders.map(normalizeOrder);

                    // Merge with existing orders to avoid duplicates
                    const existingIds = new Set(state.orders.map(o => o.id));
                    const newOrders = normalizedActive.filter(o => !existingIds.has(o.id));
                    state.orders = [...newOrders, ...state.orders];
                }
            })
            // Fetch Detail
            .addCase(fetchOrderDetail.fulfilled, (state, action) => {
                state.currentOrder = normalizeOrder(action.payload);
            })
            // Cancel Order
            .addCase(cancelOrder.fulfilled, (state, action) => {
                const normalizedOrder = normalizeOrder(action.payload);
                if (state.currentOrder?.id === normalizedOrder.id) {
                    state.currentOrder = normalizedOrder;
                }
                const index = state.orders.findIndex(o => o.id === normalizedOrder.id);
                if (index !== -1) {
                    state.orders[index] = normalizedOrder;
                }
            })
            // Rate Order
            .addCase(rateOrder.fulfilled, (state, action) => {
                const index = state.orders.findIndex(o => o.id === action.payload.orderId);
                if (index !== -1) {
                    state.orders[index].review = action.payload;
                }
                if (state.currentOrder?.id === action.payload.orderId) {
                    state.currentOrder.review = action.payload;
                }
            });
    },
});


export const { clearCurrentOrder, clearOrderError, updateOrderStatus, updateRiderLocation } = orderSlice.actions;
export default orderSlice.reducer;
