import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as searchApi from '../../api/endpoints/search';

export const searchRestaurants = createAsyncThunk(
    'search/searchRestaurants',
    async ({ query, filters }, { rejectWithValue }) => {
        try {
            const response = await searchApi.searchRestaurants(query, filters);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const getSuggestions = createAsyncThunk(
    'search/getSuggestions',
    async (query, { rejectWithValue }) => {
        try {
            const response = await searchApi.getSuggestions(query);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const fetchSearchHistory = createAsyncThunk(
    'search/fetchSearchHistory',
    async (_, { rejectWithValue }) => {
        try {
            const response = await searchApi.getSearchHistory();
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const addToRecentSearches = createAsyncThunk(
    'search/addToRecentSearches',
    async (query, { rejectWithValue }) => {
        try {
            const response = await searchApi.saveSearchHistory(query);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const clearRecentSearches = createAsyncThunk(
    'search/clearRecentSearches',
    async (_, { rejectWithValue }) => {
        try {
            const response = await searchApi.clearSearchHistory();
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const initialState = {
    query: '',
    results: [],
    suggestions: [],
    recentSearches: [],
    popularSearches: ['Pizza', 'Burger', 'Sushi', 'Desserts', 'Healthy', 'Pasta'],
    filters: {
        sortBy: 'relevance',
        priceRange: [],
        cuisines: [],
        minRating: 0,
        maxDeliveryTime: 60,
        freeDeliveryOnly: false
    },
    isLoading: false,
    error: null
};

const searchSlice = createSlice({
    name: 'search',
    initialState,
    reducers: {
        setQuery: (state, action) => {
            state.query = action.payload;
        },
        applyFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        resetFilters: (state) => {
            state.filters = initialState.filters;
        },
        clearResults: (state) => {
            state.results = [];
            state.query = '';
        }
    },
    extraReducers: (builder) => {
        builder
            // searchRestaurants
            .addCase(searchRestaurants.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(searchRestaurants.fulfilled, (state, action) => {
                state.isLoading = false;
                if (action.payload) {
                    const data = action.payload.data || action.payload;
                    state.results = data.restaurants || (Array.isArray(data) ? data : []);
                }
            })
            .addCase(searchRestaurants.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })

            // getSuggestions
            .addCase(getSuggestions.fulfilled, (state, action) => {
                state.suggestions = action.payload || [];
            })

            // fetchSearchHistory
            .addCase(fetchSearchHistory.fulfilled, (state, action) => {
                state.recentSearches = action.payload || [];
            })

            // addToRecentSearches
            .addCase(addToRecentSearches.fulfilled, (state, action) => {
                // Optionally update local state
            })

            // clearRecentSearches
            .addCase(clearRecentSearches.fulfilled, (state) => {
                state.recentSearches = [];
            });
    }
});

export const { setQuery, applyFilters, resetFilters, clearResults } = searchSlice.actions;
export default searchSlice.reducer;
