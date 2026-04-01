import apiClient from '../client';

export const notificationApi = {
    getNotifications: async (params = {}) => {
        const response = await apiClient.get('/notifications', { params });
        return response.data;
    },
    updateNotificationPreferences: async (preferences) => {
        const response = await apiClient.put('/notifications/preferences', preferences);
        return response.data;
    },
    markAllAsRead: async () => {
        const response = await apiClient.put('/notifications/read-all');
        return response.data;
    },
    markAsRead: async (id) => {
        const response = await apiClient.put(`/notifications/${id}/read`);
        return response.data;
    },
    deleteNotification: async (id) => {
        const response = await apiClient.delete(`/notifications/${id}`);
        return response.data;
    },
    registerPushToken: async (token, platform) => {
        const response = await apiClient.post('/notifications/register', { token, platform });
        return response.data;
    },
};


export default notificationApi;
