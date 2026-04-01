import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as restaurantApi from '../../api/endpoints/restaurant';

export const fetchRestaurants = createAsyncThunk(
    'restaurant/fetchRestaurants',
    async (params, { rejectWithValue }) => {
        try {
            const response = await restaurantApi.getRestaurants(params);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchPopularRestaurants = createAsyncThunk(
    'restaurant/fetchPopularRestaurants',
    async (_, { rejectWithValue }) => {
        try {
            const response = await restaurantApi.getPopularRestaurants();
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchCategories = createAsyncThunk(
    'restaurant/fetchCategories',
    async (_, { rejectWithValue }) => {
        try {
            const response = await restaurantApi.getCategories();
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const loadMoreRestaurants = createAsyncThunk(
    'restaurant/loadMoreRestaurants',
    async (_, { getState, rejectWithValue }) => {
        const { restaurant, location } = getState();
        const { page, limit, hasMore } = restaurant.pagination;
        const { selectedCategory, filters } = restaurant;
        const { currentLocation } = location || { currentLocation: {} };

        if (!hasMore) return null;

        try {
            const params = {
                page: page + 1,
                limit,
                category: selectedCategory,
                search: filters.search,
                latitude: currentLocation?.latitude,
                longitude: currentLocation?.longitude,
                sortBy: filters.sortBy
            };
            const response = await restaurantApi.getRestaurants(params);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const refreshRestaurants = createAsyncThunk(
    'restaurant/refreshRestaurants',
    async (_, { getState, rejectWithValue }) => {
        const { restaurant, location } = getState();
        const { limit } = restaurant.pagination;
        const { selectedCategory, filters } = restaurant;
        const { currentLocation } = location || { currentLocation: {} };

        try {
            const params = {
                page: 1,
                limit,
                category: selectedCategory,
                search: filters.search,
                latitude: currentLocation?.latitude,
                longitude: currentLocation?.longitude,
                sortBy: filters.sortBy
            };
            const response = await restaurantApi.getRestaurants(params);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const initialState = {
    restaurants: [],
    popularRestaurants: [],
    categories: [],
    selectedCategory: null,
    filters: {
        search: '',
        priceRange: [],
        rating: 0,
        sortBy: 'relevance'
    },
    pagination: {
        page: 1,
        limit: 20,
        total: 0,
        hasMore: true
    },
    isLoading: false,
    isPopularLoading: false,
    isCategoriesLoading: false,
    isLoadingMore: false,
    isRefreshing: false,
    error: null
};

const restaurantSlice = createSlice({
    name: 'restaurant',
    initialState,
    reducers: {
        filterByCategory: (state, action) => {
            state.selectedCategory = action.payload;
            state.pagination.page = 1;
            state.restaurants = [];
            state.pagination.hasMore = true;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
            state.pagination.page = 1;
            state.restaurants = [];
            state.pagination.hasMore = true;
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
            state.selectedCategory = null;
            state.pagination.page = 1;
            state.restaurants = [];
            state.pagination.hasMore = true;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // fetchRestaurants
            .addCase(fetchRestaurants.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchRestaurants.fulfilled, (state, action) => {
                state.isLoading = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    const rawRestaurants = data.restaurants || data.trending || (Array.isArray(data) ? data : []);

                    state.restaurants = rawRestaurants.map(repo => ({
                        id: repo.id,
                        name: repo.name,
                        image: repo.logoUrl || repo.imageUrl || 'https://placehold.co/300x200/F97316/FFFFFF?text=' + encodeURIComponent(repo.name),
                        rating: parseFloat(repo.averageRating || repo.rating || '0'),
                        reviewCount: repo.reviewCount || 0,
                        cuisine: Array.isArray(repo.cuisineTypes) ? repo.cuisineTypes.join(', ') : (repo.cuisine || 'Fast Food'),
                        deliveryTime: repo.deliveryTime || 30,
                        distance: repo.distance || 2.5,
                        deliveryFee: repo.deliveryFee || 0,
                        discount: repo.discount,
                        offer: repo.offer
                    }));

                    state.pagination.total = data.total || state.restaurants.length;
                    state.pagination.hasMore = (state.restaurants.length < state.pagination.total);
                }
            })
            .addCase(fetchRestaurants.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // fetchPopularRestaurants
            .addCase(fetchPopularRestaurants.pending, (state) => {
                state.isPopularLoading = true;
            })
            .addCase(fetchPopularRestaurants.fulfilled, (state, action) => {
                state.isPopularLoading = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    const rawRestaurants = data.trending || data.restaurants || (Array.isArray(data) ? data : []);

                    state.popularRestaurants = rawRestaurants.map(repo => ({
                        id: repo.id,
                        name: repo.name,
                        image: repo.logoUrl || repo.imageUrl || 'https://placehold.co/300x200/F97316/FFFFFF?text=' + encodeURIComponent(repo.name),
                        rating: parseFloat(repo.averageRating || repo.rating || '0'),
                        reviewCount: repo.reviewCount || 0,
                        cuisine: Array.isArray(repo.cuisineTypes) ? repo.cuisineTypes.join(', ') : (repo.cuisine || 'Fast Food'),
                        deliveryTime: repo.deliveryTime || 30,
                        distance: repo.distance || 2.5,
                        deliveryFee: repo.deliveryFee || 0,
                        discount: repo.discount,
                        offer: repo.offer
                    }));
                }
            })
            .addCase(fetchPopularRestaurants.rejected, (state, action) => {
                state.isPopularLoading = false;
                state.error = action.payload;
            })

            // fetchCategories
            .addCase(fetchCategories.pending, (state) => {
                state.isCategoriesLoading = true;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.isCategoriesLoading = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    state.categories = data.categories || (Array.isArray(data) ? data : []);
                }
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.isCategoriesLoading = false;
            })

            // loadMoreRestaurants
            .addCase(loadMoreRestaurants.pending, (state) => {
                state.isLoadingMore = true;
            })
            .addCase(loadMoreRestaurants.fulfilled, (state, action) => {
                state.isLoadingMore = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    const rawRestaurants = data.restaurants || data.trending || (Array.isArray(data) ? data : []);

                    const newMappedRestaurants = rawRestaurants.map(repo => ({
                        id: repo.id,
                        name: repo.name,
                        image: repo.logoUrl || repo.imageUrl || 'https://placehold.co/300x200/F97316/FFFFFF?text=' + encodeURIComponent(repo.name),
                        rating: parseFloat(repo.averageRating || repo.rating || '0'),
                        reviewCount: repo.reviewCount || 0,
                        cuisine: Array.isArray(repo.cuisineTypes) ? repo.cuisineTypes.join(', ') : (repo.cuisine || 'Fast Food'),
                        deliveryTime: repo.deliveryTime || 30,
                        distance: repo.distance || 2.5,
                        deliveryFee: repo.deliveryFee || 0,
                        discount: repo.discount,
                        offer: repo.offer
                    }));

                    state.restaurants = [...state.restaurants, ...newMappedRestaurants];
                    state.pagination.page += 1;
                    state.pagination.total = data.total || state.restaurants.length;
                    state.pagination.hasMore = (state.restaurants.length < state.pagination.total);
                }
            })
            .addCase(loadMoreRestaurants.rejected, (state, action) => {
                state.isLoadingMore = false;
                state.error = action.payload;
            })

            // refreshRestaurants
            .addCase(refreshRestaurants.pending, (state) => {
                state.isRefreshing = true;
            })
            .addCase(refreshRestaurants.fulfilled, (state, action) => {
                state.isRefreshing = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    const rawRestaurants = data.restaurants || data.trending || (Array.isArray(data) ? data : []);

                    state.restaurants = rawRestaurants.map(repo => ({
                        id: repo.id,
                        name: repo.name,
                        image: repo.logoUrl || repo.imageUrl || 'https://placehold.co/300x200/F97316/FFFFFF?text=' + encodeURIComponent(repo.name),
                        rating: parseFloat(repo.averageRating || repo.rating || '0'),
                        reviewCount: repo.reviewCount || 0,
                        cuisine: Array.isArray(repo.cuisineTypes) ? repo.cuisineTypes.join(', ') : (repo.cuisine || 'Fast Food'),
                        deliveryTime: repo.deliveryTime || 30,
                        distance: repo.distance || 2.5,
                        deliveryFee: repo.deliveryFee || 0,
                        discount: repo.discount,
                        offer: repo.offer
                    }));

                    state.pagination.page = 1;
                    state.pagination.total = data.total || state.restaurants.length;
                    state.pagination.hasMore = (state.restaurants.length < state.pagination.total);
                }
            })
            .addCase(refreshRestaurants.rejected, (state, action) => {
                state.isRefreshing = false;
                state.error = action.payload;
            });
    }
});

export const { filterByCategory, setFilters, clearFilters, clearError } = restaurantSlice.actions;
export default restaurantSlice.reducer;
