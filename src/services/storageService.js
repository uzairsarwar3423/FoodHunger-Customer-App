import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';

export const storageService = {
    saveToken: async (token) => {
        try {
            if (isWeb) {
                localStorage.setItem('userToken', token);
            } else {
                await SecureStore.setItemAsync('userToken', token);
            }
        } catch (error) {
            console.error('Error saving access token:', error);
        }
    },

    saveRefreshToken: async (token) => {
        try {
            if (isWeb) {
                localStorage.setItem('refreshToken', token);
            } else {
                await SecureStore.setItemAsync('refreshToken', token);
            }
        } catch (error) {
            console.error('Error saving refresh token:', error);
        }
    },

    getToken: async () => {
        try {
            if (isWeb) {
                return localStorage.getItem('userToken');
            } else {
                return await SecureStore.getItemAsync('userToken');
            }
        } catch (error) {
            console.error('Error getting access token:', error);
            return null;
        }
    },

    getRefreshToken: async () => {
        try {
            if (isWeb) {
                return localStorage.getItem('refreshToken');
            } else {
                return await SecureStore.getItemAsync('refreshToken');
            }
        } catch (error) {
            console.error('Error getting refresh token:', error);
            return null;
        }
    },

    removeToken: async () => {
        try {
            if (isWeb) {
                localStorage.removeItem('userToken');
            } else {
                await SecureStore.deleteItemAsync('userToken');
            }
        } catch (error) {
            console.error('Error removing access token:', error);
        }
    },

    removeRefreshToken: async () => {
        try {
            if (isWeb) {
                localStorage.removeItem('refreshToken');
            } else {
                await SecureStore.deleteItemAsync('refreshToken');
            }
        } catch (error) {
            console.error('Error removing refresh token:', error);
        }
    },

    saveData: async (key, value) => {
        try {
            const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
            if (isWeb) {
                localStorage.setItem(key, stringValue);
            } else {
                await SecureStore.setItemAsync(key, stringValue);
            }
        } catch (error) {
            console.error(`Error saving data for key ${key}:`, error);
        }
    },

    getData: async (key) => {
        try {
            const value = isWeb ? localStorage.getItem(key) : await SecureStore.getItemAsync(key);
            if (!value) return null;
            try {
                return JSON.parse(value);
            } catch {
                return value;
            }
        } catch (error) {
            console.error(`Error getting data for key ${key}:`, error);
            return null;
        }
    },
};

export default storageService;
