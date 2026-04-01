import React, { useEffect, useState, useRef } from 'react';
import { NavigationContainer, NavigationIndependentTree } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { loadUser } from '../store/slices/authSlice';
import { fetchActiveOrders } from '../store/slices/orderSlice';
import { fetchCart } from '../store/slices/cartSlice';
import socketService from '../services/socketService';
import Loading from '../components/common/Loading';
import linking from './linking';
import notificationService from '../services/notificationService';
import InAppNotification from '../components/common/InAppNotification';

const AppNavigator = () => {
    const dispatch = useDispatch();
    const navigationRef = useRef();
    const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
    const [activeNotification, setActiveNotification] = useState(null);

    useEffect(() => {
        dispatch(loadUser());
    }, [dispatch]);

    useEffect(() => {
        if (isAuthenticated) {
            dispatch(fetchCart());

            // Register for push notifications
            notificationService.registerForPushNotifications();

            // Global socket subscription for active orders
            const syncActiveOrders = async () => {
                try {
                    const resultAction = await dispatch(fetchActiveOrders());
                    if (fetchActiveOrders.fulfilled.match(resultAction)) {
                        const activeOrders = resultAction.payload;
                        if (Array.isArray(activeOrders)) {
                            activeOrders.forEach(order => {
                                socketService.subscribeToOrder(order.id);
                            });
                        }
                    }
                } catch (error) {
                    console.error('[AppNavigator] Error syncing active orders:', error);
                }
            };
            syncActiveOrders();

            // Setup listeners
            const subscriptions = notificationService.setupNotificationListeners(
                (notification) => {
                    // Show in-app banner for foreground notifications
                    setActiveNotification(notification);
                },
                (notification) => {
                    // Handle notification tap
                    if (navigationRef.current) {
                        notificationService.handleNotificationTap(notification, navigationRef.current);
                    }
                }
            );

            return () => {
                subscriptions.forEach(sub => sub.remove());
            };
        }
    }, [isAuthenticated, dispatch]);

    if (isLoading) {
        return <Loading fullScreen />;
    }

    return (
        <NavigationIndependentTree>
            <NavigationContainer
                ref={navigationRef}
                linking={linking}
            >
                {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
            </NavigationContainer>
            <InAppNotification
                notification={activeNotification}
                onHide={() => setActiveNotification(null)}
                onTap={(notification) => {
                    if (navigationRef.current) {
                        notificationService.handleNotificationTap(notification, navigationRef.current);
                    }
                }}
            />
        </NavigationIndependentTree>
    );
};


export default AppNavigator;
