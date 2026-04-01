import apiClient from '../client';

export const authApi = {
    login: async (identifier, password) => {
        const response = await apiClient.post('/auth/login', { identifier, password });
        return response.data;
    },
    register: async (userData) => {
        const response = await apiClient.post('/auth/register', userData);
        return response.data;
    },
    refreshToken: async (refreshToken) => {
        const response = await apiClient.post('/auth/refresh-token', { refreshToken });
        return response.data;
    },
    logout: async (refreshToken) => {
        const response = await apiClient.post('/auth/logout', { refreshToken });
        return response.data;
    },
    verifyEmail: async (token) => {
        const response = await apiClient.post('/auth/verify-email', { token });
        return response.data;
    },
    resendVerification: async (email) => {
        const response = await apiClient.post('/auth/resend-verification', { email });
        return response.data;
    },
    forgotPassword: async (email) => {
        const response = await apiClient.post('/auth/forgot-password', { email });
        return response.data;
    },
    resetPassword: async (token, password) => {
        const response = await apiClient.post(`/auth/reset-password/${token}`, { password });
        return response.data;
    },
    changePassword: async (currentPassword, newPassword) => {
        const response = await apiClient.put('/auth/change-password', { currentPassword, newPassword });
        return response.data;
    },
};

export default authApi;
