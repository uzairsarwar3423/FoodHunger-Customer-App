import apiClient from '../client';

export const userApi = {
    getProfile: async () => {
        const response = await apiClient.get('/users/profile');
        return response.data;
    },
    updateProfile: async (userData) => {
        const response = await apiClient.put('/users/profile', userData);
        return response.data;
    },
    uploadAvatar: async (formData) => {
        const response = await apiClient.post('/users/avatar', formData);
        return response.data;
    },

    deleteAvatar: async () => {
        const response = await apiClient.delete('/users/avatar');
        return response.data;
    },
    getFavorites: async () => {
        const response = await apiClient.get('/users/favorites');
        return response.data;
    },
    toggleFavorite: async (restaurantId) => {
        const response = await apiClient.post(`/users/favorites/${restaurantId}`);
        return response.data;
    },
};

export default userApi;
