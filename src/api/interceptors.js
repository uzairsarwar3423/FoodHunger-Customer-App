import storage from '../services/storageService';
import apiClient from './client';
import Toast from 'react-native-toast-message';
import { logout, updateToken } from '../store/slices/authSlice';
import { store } from '../store';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve(token);
        }
    });

    failedQueue = [];
};

export const setupInterceptors = () => {
    // Request Interceptor
    apiClient.interceptors.request.use(
        async (config) => {
            const token = await storage.getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    // Response Interceptor
    apiClient.interceptors.response.use(
        (response) => {
            return response;
        },
        async (error) => {
            const originalRequest = error.config;

            if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/refresh-token')) {
                if (isRefreshing) {
                    return new Promise(function (resolve, reject) {
                        failedQueue.push({ resolve, reject });
                    })
                        .then((token) => {
                            originalRequest.headers.Authorization = `Bearer ${token}`;
                            return apiClient(originalRequest);
                        })
                        .catch((err) => {
                            return Promise.reject(err);
                        });
                }

                originalRequest._retry = true;
                isRefreshing = true;

                try {
                    const refreshToken = await storage.getRefreshToken();
                    if (!refreshToken) {
                        throw new Error('No refresh token available');
                    }
                    const response = await apiClient.post('/auth/refresh-token', { refreshToken });

                    const { accessToken, refreshToken: newRefreshToken } = response.data.data;

                    await storage.saveToken(accessToken);
                    await storage.saveRefreshToken(newRefreshToken);

                    store.dispatch(updateToken(accessToken));

                    apiClient.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
                    originalRequest.headers.Authorization = `Bearer ${accessToken}`;

                    processQueue(null, accessToken);
                    return apiClient(originalRequest);
                } catch (refreshError) {
                    processQueue(refreshError, null);
                    store.dispatch(logout());
                    Toast.show({
                        type: 'error',
                        text1: 'Session Expired',
                        text2: 'Please login again.',
                    });
                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            }

            if (error.response) {
                const { status, data } = error.response;

                switch (status) {
                    case 403:
                        Toast.show({
                            type: 'error',
                            text1: 'Access Denied',
                            text2: 'You do not have permission to perform this action.',
                        });
                        break;
                    case 404:
                        Toast.show({
                            type: 'error',
                            text1: 'Not Found',
                            text2: 'The requested resource was not found.',
                        });
                        break;
                    case 500:
                        Toast.show({
                            type: 'error',
                            text1: 'Server Error',
                            text2: 'Something went wrong on our end. Please try again later.',
                        });
                        break;
                    default:
                        Toast.show({
                            type: 'error',
                            text1: 'Error',
                            text2: data?.message || 'An unexpected error occurred.',
                        });
                }
            } else if (error.request) {
                Toast.show({
                    type: 'error',
                    text1: 'Network Error',
                    text2: 'Please check your internet connection.',
                });
            }
            return Promise.reject(error);
        }
    );
};
