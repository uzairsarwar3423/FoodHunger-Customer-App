import { useEffect, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import socketService from '../services/socketService';
import { updateConnectionStatus } from '../store/slices/socketSlice';

export const useSocket = () => {
    const dispatch = useDispatch();
    const { isConnected, connectionStatus } = useSelector((state) => state.socket);
    const { token, isAuthenticated } = useSelector((state) => state.auth);

    useEffect(() => {
        if (isAuthenticated && token) {
            socketService.connect(token);
        } else {
            socketService.disconnect();
        }

        // 1. App State Handling
        const appStateListener = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'active' && isAuthenticated && token) {
                socketService.connect(token);
            } else if (nextAppState === 'background') {
                // Keep connected for a while or disconnect based on preference
                // For this app, we'll keep it simple: stay connected unless specified
            }
        });

        // 2. Network Change Handling
        const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
            if (state.isConnected) {
                if (isAuthenticated && token) {
                    socketService.connect(token);
                }
            } else {
                dispatch(updateConnectionStatus('disconnected'));
            }
        });

        return () => {
            appStateListener.remove();
            unsubscribeNetInfo();
            // socketService.disconnect(); // Don't disconnect here if used in multiple places
        };
    }, [isAuthenticated, token, dispatch]);

    const subscribeToOrder = useCallback((orderId) => {
        socketService.subscribeToOrder(orderId);
    }, []);

    const unsubscribeFromOrder = useCallback((orderId) => {
        socketService.unsubscribeFromOrder(orderId);
    }, []);

    const on = useCallback((event, callback) => {
        socketService.on(event, callback);
    }, []);

    const off = useCallback((event, callback) => {
        socketService.off(event, callback);
    }, []);

    return {
        isConnected,
        connectionStatus,
        subscribeToOrder,
        unsubscribeFromOrder,
        on,
        off,
    };
};

export default useSocket;
