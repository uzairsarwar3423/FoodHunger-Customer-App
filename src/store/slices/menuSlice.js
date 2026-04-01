import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as menuApi from '../../api/endpoints/menu';

export const fetchRestaurantDetail = createAsyncThunk(
    'menu/fetchRestaurantDetail',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await menuApi.getRestaurantDetail(restaurantId);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchMenu = createAsyncThunk(
    'menu/fetchMenu',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await menuApi.getRestaurantMenu(restaurantId);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const initialState = {
    restaurant: null,
    menuItems: [],
    categories: [],
    isLoading: false,
    error: null
};

const menuSlice = createSlice({
    name: 'menu',
    initialState,
    reducers: {
        clearMenu: (state) => {
            state.restaurant = null;
            state.menuItems = [];
            state.categories = [];
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // fetchRestaurantDetail
            .addCase(fetchRestaurantDetail.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchRestaurantDetail.fulfilled, (state, action) => {
                state.isLoading = false;
                state.restaurant = action.payload.data || action.payload;
            })
            .addCase(fetchRestaurantDetail.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // fetchMenu
            .addCase(fetchMenu.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchMenu.fulfilled, (state, action) => {
                state.isLoading = false;
                const data = action.payload.data || action.payload;

                // The menu might come as an array of categories with items, 
                // or a flat list of items. We'll handle both.
                if (data.categories) {
                    state.categories = data.categories;
                    // Flatten items for menuItems if needed, or keep categories
                    state.menuItems = data.categories.reduce((acc, cat) => {
                        const itemsWithCat = (cat.items || []).map(item => ({
                            ...item,
                            category: item.category || { name: cat.name, id: cat.id }
                        }));
                        return [...acc, ...itemsWithCat];
                    }, []);
                } else if (Array.isArray(data)) {
                    state.menuItems = data;
                    // Extract unique categories if it's a flat list
                    const cats = [...new Set(data.map(item => item.category?.name))];
                    state.categories = cats.map(name => ({ name, id: name }));
                } else if (data.menu) {
                    state.menuItems = data.menu;
                } else if (typeof data === 'object' && data !== null) {
                    // Handle structure where data is { "CategoryName": [items...] }
                    const flattenedItems = [];
                    const categories = [];

                    Object.keys(data).forEach(catName => {
                        if (Array.isArray(data[catName])) {
                            categories.push({ name: catName, id: catName });
                            data[catName].forEach(item => {
                                flattenedItems.push({
                                    ...item,
                                    category: item.category || { name: catName }
                                });
                            });
                        }
                    });

                    if (flattenedItems.length > 0) {
                        state.menuItems = flattenedItems;
                        state.categories = categories;
                    }
                }
            })
            .addCase(fetchMenu.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            });
    }
});

export const { clearMenu } = menuSlice.actions;
export default menuSlice.reducer;
