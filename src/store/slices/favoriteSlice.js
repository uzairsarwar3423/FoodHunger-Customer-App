import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import userApi from '../../api/endpoints/user';

export const fetchFavorites = createAsyncThunk(
    'favorite/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await userApi.getFavorites();
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const toggleFavorite = createAsyncThunk(
    'favorite/toggle',
    async (restaurantId, { rejectWithValue }) => {
        try {
            const response = await userApi.toggleFavorite(restaurantId);
            return { restaurantId, isFavorite: response.data.isFavorite };
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const favoriteSlice = createSlice({
    name: 'favorite',
    initialState: {
        favorites: [],
        isLoading: false,
        error: null,
    },
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchFavorites.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchFavorites.fulfilled, (state, action) => {
                state.isLoading = false;
                state.favorites = action.payload;
            })
            .addCase(fetchFavorites.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(toggleFavorite.fulfilled, (state, action) => {
                const { restaurantId, isFavorite } = action.payload;
                if (isFavorite) {
                    // This is a bit tricky since we might not have the full restaurant object
                    // Usually the toggle response or a subsequent fetch would handle this
                } else {
                    state.favorites = state.favorites.filter(f => f.id !== restaurantId);
                }
            });
    }
});

export const { clearError } = favoriteSlice.actions;
export default favoriteSlice.reducer;
