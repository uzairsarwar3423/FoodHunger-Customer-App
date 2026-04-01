import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    isConnected: false,
    connectionStatus: 'disconnected', // 'connecting' | 'connected' | 'disconnected' | 'error' | 'reconnecting'
    activeSubscriptions: [],
    lastError: null,
    reconnectAttempts: 0,
};

const socketSlice = createSlice({
    name: 'socket',
    initialState,
    reducers: {
        socketConnected: (state) => {
            state.isConnected = true;
            state.connectionStatus = 'connected';
            state.reconnectAttempts = 0;
            state.lastError = null;
        },
        socketDisconnected: (state) => {
            state.isConnected = false;
            state.connectionStatus = 'disconnected';
        },
        socketConnecting: (state) => {
            state.connectionStatus = 'connecting';
        },
        socketError: (state, action) => {
            state.isConnected = false;
            state.connectionStatus = 'error';
            state.lastError = action.payload;
            state.reconnectAttempts += 1;
        },
        updateConnectionStatus: (state, action) => {
            state.connectionStatus = action.payload;
        },
        addSubscription: (state, action) => {
            if (!state.activeSubscriptions.includes(action.payload)) {
                state.activeSubscriptions.push(action.payload);
            }
        },
        removeSubscription: (state, action) => {
            state.activeSubscriptions = state.activeSubscriptions.filter(
                (id) => id !== action.payload
            );
        },
        clearSubscriptions: (state) => {
            state.activeSubscriptions = [];
        },
    },
});

export const {
    socketConnected,
    socketDisconnected,
    socketConnecting,
    socketError,
    updateConnectionStatus,
    addSubscription,
    removeSubscription,
    clearSubscriptions,
} = socketSlice.actions;

export default socketSlice.reducer;
