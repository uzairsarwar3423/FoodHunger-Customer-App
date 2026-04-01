import * as ExpoNotifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import notificationApi from '../api/endpoints/notification';
import storageService from './storageService';

// On web, expo-notifications methods throw UnavailabilityError even when just accessed.
// We use a proxy or a simple mock to avoid this.
const Notifications = Platform.OS === 'web'
    ? {
        setNotificationHandler: () => { },
        getPermissionsAsync: async () => ({ status: 'denied' }),
        requestPermissionsAsync: async () => ({ status: 'denied' }),
        getExpoPushTokenAsync: async () => ({ data: '' }),
        addNotificationReceivedListener: () => ({ remove: () => { } }),
        addNotificationResponseReceivedListener: () => ({ remove: () => { } }),
        scheduleNotificationAsync: async () => { },
        cancelAllScheduledNotificationsAsync: async () => { },
    }
    : ExpoNotifications;

// Configure how notifications are handled when the app is in the foreground
if (Platform.OS !== 'web') {
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: true,
        }),
    });
}

export const notificationService = {
    // 1. Request Permissions
    requestPermissions: async () => {
        if (Platform.OS === 'web') return { status: 'denied' };

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;

        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }

        return { status: finalStatus };
    },

    // 2. Register for Push Notifications
    registerForPushNotifications: async () => {
        // In a real app, we'd check if we are on a physical device
        // if (!Device.isDevice) return null;

        const { status } = await notificationService.requestPermissions();
        if (status !== 'granted') return null;

        try {
            // Get Expo Push Token
            const tokenData = await Notifications.getExpoPushTokenAsync({
                projectId: Constants.expoConfig?.extra?.eas?.projectId,
            });
            const token = tokenData.data;

            // Send to backend
            await notificationApi.registerPushToken(token, Platform.OS);

            // Store locally
            await storageService.setItem('push_token', token);

            return token;
        } catch (error) {
            console.error('Error registering for push notifications:', error);
            return null;
        }
    },

    // 3. Setup Notification Listeners
    setupNotificationListeners: (onReceived, onResponse) => {
        if (Platform.OS === 'web') return [];

        const receivedSubscription = Notifications.addNotificationReceivedListener(notification => {
            if (onReceived) onReceived(notification);
        });

        const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
            if (onResponse) onResponse(response.notification);
        });

        return [receivedSubscription, responseSubscription];
    },

    // 4. Schedule Local Notification
    scheduleLocalNotification: async (title, body, data = {}) => {
        if (Platform.OS === 'web') {
            console.log('Notification (Web Fallback):', title, body, data);
            return;
        }

        await Notifications.scheduleNotificationAsync({
            content: {
                title,
                body,
                data,
                sound: true,
            },
            trigger: null, // deliver immediately
        });
    },

    // 5. Cancel All Notifications
    cancelAllNotifications: async () => {
        if (Platform.OS === 'web') return;
        await Notifications.cancelAllScheduledNotificationsAsync();
    },

    // 6. Handle Notification Tap
    handleNotificationTap: (notification, navigation) => {
        const { data } = notification.request.content;
        if (!data) return;

        console.log('Notification tapped with data:', data);

        switch (data.action || data.type) {
            case 'track':
            case 'order_status':
                if (data.orderId) {
                    navigation.navigate('Orders', {
                        screen: 'TrackOrder',
                        params: { orderId: data.orderId }
                    });
                }
                break;

            case 'view_menu':
            case 'restaurant_update':
                if (data.restaurantId) {
                    navigation.navigate('RestaurantDetail', {
                        restaurantId: data.restaurantId
                    });
                }
                break;

            case 'rate':
            case 'order_delivered':
                if (data.orderId) {
                    navigation.navigate('Orders', {
                        screen: 'OrderDetail',
                        params: { orderId: data.orderId }
                    });
                }
                break;

            case 'view_offer':
            case 'promotion':
                navigation.navigate('Offers');
                break;

            default:
                navigation.navigate('Notifications');
                break;
        }

        // Mark as read in backend if ID exists
        if (data.notificationId) {
            notificationApi.markAsRead(data.notificationId).catch(console.error);
        }
    }
};

export default notificationService;
