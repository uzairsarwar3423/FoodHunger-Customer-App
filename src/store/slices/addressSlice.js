import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import addressApi from '../../api/endpoints/address';

export const fetchAddresses = createAsyncThunk(
    'address/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const response = await addressApi.getAddresses();
            return response.data; // Assuming response is { status, data: [...] }
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const addAddress = createAsyncThunk(
    'address/add',
    async (addressData, { rejectWithValue }) => {
        try {
            const response = await addressApi.addAddress(addressData);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const updateAddress = createAsyncThunk(
    'address/update',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await addressApi.updateAddress(id, data);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const deleteAddress = createAsyncThunk(
    'address/delete',
    async (id, { rejectWithValue }) => {
        try {
            await addressApi.deleteAddress(id);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const setDefaultAddress = createAsyncThunk(
    'address/setDefault',
    async (id, { rejectWithValue }) => {
        try {
            const response = await addressApi.setDefaultAddress(id);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const addressSlice = createSlice({
    name: 'address',
    initialState: {
        addresses: [],
        selectedAddress: null,
        isLoading: false,
        error: null,
    },
    reducers: {
        setSelectedAddress: (state, action) => {
            state.selectedAddress = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch Addresses
            .addCase(fetchAddresses.pending, (state) => {
                state.isLoading = true;
                state.error = null;
            })
            .addCase(fetchAddresses.fulfilled, (state, action) => {
                state.isLoading = false;
                state.addresses = action.payload;
                // Auto-select default address if none selected
                if (!state.selectedAddress && action.payload.length > 0) {
                    const defaultAddress = action.payload.find(addr => addr.isDefault);
                    state.selectedAddress = defaultAddress || action.payload[0];
                }
            })
            .addCase(fetchAddresses.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Add Address
            .addCase(addAddress.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(addAddress.fulfilled, (state, action) => {
                state.isLoading = false;
                state.addresses.push(action.payload);
                if (action.payload.isDefault) {
                    state.addresses = state.addresses.map(addr => ({
                        ...addr,
                        isDefault: addr.id === action.payload.id
                    }));
                    state.selectedAddress = action.payload;
                }
            })
            .addCase(addAddress.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            // Update Address
            .addCase(updateAddress.fulfilled, (state, action) => {
                const index = state.addresses.findIndex(addr => addr.id === action.payload.id);
                if (index !== -1) {
                    state.addresses[index] = action.payload;
                }
                if (state.selectedAddress?.id === action.payload.id) {
                    state.selectedAddress = action.payload;
                }
                if (action.payload.isDefault) {
                    state.addresses = state.addresses.map(addr => ({
                        ...addr,
                        isDefault: addr.id === action.payload.id
                    }));
                }
            })
            // Delete Address
            .addCase(deleteAddress.fulfilled, (state, action) => {
                state.addresses = state.addresses.filter(addr => addr.id !== action.payload);
                if (state.selectedAddress?.id === action.payload) {
                    state.selectedAddress = state.addresses.length > 0 ? state.addresses[0] : null;
                }
            })
            // Set Default
            .addCase(setDefaultAddress.fulfilled, (state, action) => {
                state.addresses = state.addresses.map(addr => ({
                    ...addr,
                    isDefault: addr.id === action.payload.id
                }));
                const updatedDefault = state.addresses.find(addr => addr.id === action.payload.id);
                if (updatedDefault) {
                    state.selectedAddress = updatedDefault;
                }
            });
    },
});

export const { setSelectedAddress, clearError } = addressSlice.actions;
export default addressSlice.reducer;
