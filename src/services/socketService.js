import { io } from 'socket.io-client';
import { Platform } from 'react-native';
import { store } from '../store';
import {
    socketConnected,
    socketDisconnected,
    socketConnecting,
    socketError,
    updateConnectionStatus,
} from '../store/slices/socketSlice';
import { updateOrderStatus, updateRiderLocation } from '../store/slices/orderSlice';
import notificationService from './notificationService';
import * as Haptics from 'expo-haptics';

const getProductionSocketUrl = () => {
    const PRODUCTION_URL = 'https://api.codewithuzair.cloud';
    let url = process.env.EXPO_PUBLIC_SOCKET_URL || PRODUCTION_URL;

    // Safety check: Avoid using localhost on mobile devices since it causes network errors
    if (url.includes('localhost') || url.includes('127.0.0.1')) {
        if (Platform.OS !== 'web') {
            console.warn('[Socket Service] Localhost URL detected on mobile platform! Forcefully falling back to:', PRODUCTION_URL);
            url = PRODUCTION_URL;
        } else if (!__DEV__) {
            console.warn('[Socket Service] Localhost URL detected in NON-DEV build, falling back to:', PRODUCTION_URL);
            url = PRODUCTION_URL;
        }
    }

    // Clean up trailing slashes
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }

    console.log('[Socket Service] Final Socket URL:', url);
    return url;
};

const SOCKET_URL = getProductionSocketUrl();
console.log('[Socket Service] Connecting to:', SOCKET_URL);

class SocketService {
    socket = null;
    isConnected = false;
    reconnectAttempts = 0;
    eventListeners = new Map();
    activeSubscriptions = new Set();
    currentToken = null;

    connect(token) {
        // If already connected with the SAME token, do nothing
        if (this.socket?.connected && this.currentToken === token) return;

        // If connected with a DIFFERENT token, disconnect first
        if (this.socket && this.currentToken !== token) {
            console.log('[Socket Service] Token changed, reconnecting...');
            this.disconnect();
        }

        this.currentToken = token;
        store.dispatch(socketConnecting());

        const authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
        const rawToken = token.startsWith('Bearer ') ? token.split(' ')[1] : token;

        console.log('[Socket Service] Connecting with token...');

        this.socket = io(SOCKET_URL, {
            auth: {
                token: rawToken, // Use raw token for most servers
                accessToken: rawToken,
                Authorization: authHeader // Standard Bearer format
            },
            extraHeaders: {
                Authorization: authHeader
            },
            transports: ['websocket'],
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            timeout: 20000,
        });

        this.setupEventListeners();
    }

    setupEventListeners() {
        if (!this.socket) return;

        // Connection Events
        this.socket.on('connect', () => {
            this.isConnected = true;
            this.reconnectAttempts = 0;
            console.log('Socket connected:', this.socket.id);
            store.dispatch(socketConnected());

            // Re-subscribe to active rooms
            this.activeSubscriptions.forEach(orderId => {
                this.socket.emit('join_order', { orderId });
            });

            this.socket.emit('user_connected');
        });

        this.socket.on('disconnect', (reason) => {
            this.isConnected = false;
            console.log('Socket disconnected:', reason);
            store.dispatch(socketDisconnected());

            if (reason === 'io server disconnect' || reason === 'transport close') {
                // Attempt reconnection
                this.socket.connect();
            }
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', {
                message: error.message,
                description: error.description,
                context: error.context,
                type: error.type
            });
            this.reconnectAttempts++;
            store.dispatch(socketError(error.message));
        });

        this.socket.on('reconnect_attempt', (attempt) => {
            console.log('Socket attempting to reconnect:', attempt);
            store.dispatch(updateConnectionStatus('reconnecting'));
        });

        this.socket.on('reconnect_error', (error) => {
            console.error('Socket reconnection error:', error.message);
        });

        this.socket.on('reconnect_failed', () => {
            console.error('Socket reconnection failed after all attempts');
            store.dispatch(socketDisconnected());
        });

        this.socket.on('reconnect', (attemptNumber) => {
            console.log('Socket reconnected after', attemptNumber, 'attempts');
            store.dispatch(socketConnected());
        });

        // Order Events
        this.socket.on('order:status_changed', (data) => {
            const { orderId, status, message } = data;
            store.dispatch(updateOrderStatus({ orderId, status }));
            notificationService.scheduleLocalNotification('Order Update', message || `Your order status is now ${status}`);
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        });

        this.socket.on('order:confirmed', (data) => {
            const { orderId, estimatedTime } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'confirmed' }));
            notificationService.scheduleLocalNotification('Order Confirmed', `Estimated delivery: ${estimatedTime}`);
        });

        this.socket.on('order:ready', (data) => {
            const { orderId } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'ready' }));
            notificationService.scheduleLocalNotification('Food Ready', 'Your food is ready for pickup!');
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        });

        this.socket.on('order:picked_up', (data) => {
            const { orderId, riderInfo } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'picked_up' }));
            notificationService.scheduleLocalNotification('Out for Delivery', `Rider ${riderInfo?.name || ''} has picked up your order.`);
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        });

        this.socket.on('order:preparing', (data) => {
            const { orderId } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'preparing' }));
            notificationService.scheduleLocalNotification('Food Preparing', 'The restaurant has started preparing your food.');
        });

        this.socket.on('order:delivering', (data) => {
            const { orderId } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'delivering' }));
            notificationService.scheduleLocalNotification('Order on the way', 'Your order is heading towards you!');
        });

        this.socket.on('order:delivered', (data) => {
            const { orderId } = data;
            store.dispatch(updateOrderStatus({ orderId, status: 'delivered' }));
            notificationService.scheduleLocalNotification('Order Delivered!', 'Enjoy your meal! Please rate your experience.');
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        });

        // Rider Location Events
        this.socket.on('rider:location_update', (data) => {
            // Throttling is handled by the receiver if needed, but we can also throttle here
            store.dispatch(updateRiderLocation(data));
        });

        this.socket.on('rider:nearby', (data) => {
            const { distance } = data;
            notificationService.scheduleLocalNotification('Rider Nearby', `Rider is ${distance}m away!`);
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            }
        });

        this.socket.on('rider:arrived', (data) => {
            notificationService.scheduleLocalNotification('Rider Arrived', 'Your rider has arrived at the delivery location!');
            if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
        });

        // Custom Listeners
        this.eventListeners.forEach((callbacks, event) => {
            this.socket.on(event, (...args) => {
                callbacks.forEach(cb => cb(...args));
            });
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
            this.isConnected = false;
            store.dispatch(socketDisconnected());
        }
    }

    subscribeToOrder(orderId) {
        if (this.socket) {
            this.socket.emit('join_order', { orderId });
            this.activeSubscriptions.add(orderId);
            console.log(`Subscribed to order: ${orderId}`);
        }
    }

    unsubscribeFromOrder(orderId) {
        if (this.socket) {
            this.socket.emit('leave_order', { orderId });
            this.activeSubscriptions.delete(orderId);
            console.log(`Unsubscribed from order: ${orderId}`);
        }
    }

    on(event, callback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, []);
        }
        this.eventListeners.get(event).push(callback);

        if (this.socket) {
            this.socket.on(event, callback);
        }
    }

    off(event, callback) {
        if (!this.eventListeners.has(event)) return;

        const callbacks = this.eventListeners.get(event);
        const index = callbacks.indexOf(callback);
        if (index !== -1) {
            callbacks.splice(index, 1);
        }

        if (this.socket) {
            this.socket.off(event, callback);
        }
    }

    emit(event, data) {
        if (this.socket?.connected) {
            this.socket.emit(event, data);
        } else {
            console.warn('Socket not connected. Cannot emit:', event);
        }
    }
}

const socketService = new SocketService();
export default socketService;
