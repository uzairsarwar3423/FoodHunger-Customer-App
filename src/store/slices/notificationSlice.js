import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import notificationApi from '../../api/endpoints/notification';

export const fetchNotifications = createAsyncThunk(
    'notification/fetchAll',
    async (params, { rejectWithValue }) => {
        try {
            const response = await notificationApi.getNotifications(params);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const markAsRead = createAsyncThunk(
    'notification/markAsRead',
    async (id, { rejectWithValue }) => {
        try {
            await notificationApi.markAsRead(id);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const markAllAsRead = createAsyncThunk(
    'notification/markAllAsRead',
    async (_, { rejectWithValue }) => {
        try {
            await notificationApi.markAllAsRead();
            return;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const deleteNotification = createAsyncThunk(
    'notification/delete',
    async (id, { rejectWithValue }) => {
        try {
            await notificationApi.deleteNotification(id);
            return id;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const updateNotificationPreferences = createAsyncThunk(
    'notification/updatePreferences',
    async (preferences, { rejectWithValue }) => {
        try {
            const response = await notificationApi.updateNotificationPreferences(preferences);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

const notificationSlice = createSlice({

    name: 'notification',
    initialState: {
        notifications: [],
        unreadCount: 0,
        isLoading: false,
        error: null,
        pagination: {
            page: 1,
            limit: 20,
            hasMore: true
        }
    },
    reducers: {
        addNotification: (state, action) => {
            state.notifications.unshift(action.payload);
            state.unreadCount += 1;
        },
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.isLoading = false;
                state.notifications = action.payload.notifications || action.payload;
                state.unreadCount = state.notifications.filter(n => !n.isRead).length;
            })
            .addCase(fetchNotifications.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload;
            })
            .addCase(markAsRead.fulfilled, (state, action) => {
                const index = state.notifications.findIndex(n => n.id === action.payload);
                if (index !== -1 && !state.notifications[index].isRead) {
                    state.notifications[index].isRead = true;
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
            })
            .addCase(markAllAsRead.fulfilled, (state) => {
                state.notifications = state.notifications.map(n => ({ ...n, isRead: true }));
                state.unreadCount = 0;
            })
            .addCase(deleteNotification.fulfilled, (state, action) => {
                const notification = state.notifications.find(n => n.id === action.payload);
                if (notification && !notification.isRead) {
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
                state.notifications = state.notifications.filter(n => n.id !== action.payload);
            });
    }
});

export const { addNotification, clearError } = notificationSlice.actions;
export default notificationSlice.reducer;
