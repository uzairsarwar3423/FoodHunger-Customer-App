import axios from 'axios';
import { Platform } from 'react-native';
import storage from '../services/storageService';


// The base URL is now managed via environment variables (.env files)
// Use EXPO_PUBLIC_ prefix for Expo to automatically load them
const getBaseURL = () => {
    // Default to production cloud API
    const PRODUCTION_URL = 'https://api.codewithuzair.cloud/api/v1';

    // EXPO_PUBLIC_ prefix allows these to be accessible in the app
    let url = process.env.EXPO_PUBLIC_API_URL || PRODUCTION_URL;

    // Safety check: Avoid using localhost in any build that isn't explicitly local dev
    // On Android/iOS, localhost will crash the app with Network Error unless using an emulator.
    if (url.includes('localhost') || url.includes('127.0.0.1')) {
        if (Platform.OS !== 'web') {
            console.warn('[API Client] Localhost detected on mobile platform! Forcefully falling back to:', PRODUCTION_URL);
            url = PRODUCTION_URL;
        } else if (__DEV__) {
            console.log('[API Client] Running in Development mode with:', url);
        } else {
            console.warn('[API Client] Localhost detected in NON-DEV build! Falling back to:', PRODUCTION_URL);
            url = PRODUCTION_URL;
        }
    }

    // Clean up trailing slashes
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }

    console.log('[API Client] Final Base URL:', url);
    return url;
};

const apiClient = axios.create({
    baseURL: getBaseURL(),
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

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

export default apiClient;

