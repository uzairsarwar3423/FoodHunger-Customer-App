import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    currentLocation: {
        latitude: 24.8607, // Default Karachi
        longitude: 67.0011,
        address: 'Karachi, Pakistan',
    },
    status: 'idle',
    error: null,
};

const locationSlice = createSlice({
    name: 'location',
    initialState,
    reducers: {
        setLocation: (state, action) => {
            state.currentLocation = action.payload;
        },
    },
});

export const { setLocation } = locationSlice.actions;
export default locationSlice.reducer;
