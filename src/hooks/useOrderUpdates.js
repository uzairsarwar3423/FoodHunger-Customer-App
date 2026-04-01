import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrderDetail } from '../store/slices/orderSlice';
import socketService from '../services/socketService';

export const useOrderUpdates = (orderId) => {
    const dispatch = useDispatch();
    const { currentOrder } = useSelector((state) => state.order);
    const { isConnected } = useSelector((state) => state.socket);
    const [isLive, setIsLive] = useState(false);
    const [riderLocation, setRiderLocation] = useState(null);
    const [orderStatus, setOrderStatus] = useState(null);
    const [lastUpdate, setLastUpdate] = useState(Date.now());

    useEffect(() => {
        if (!orderId) return;

        // Subscribe to order updates
        socketService.subscribeToOrder(orderId);
        setIsLive(isConnected);

        // Listener for status changes to track "liveness" and timestamp
        const handleStatusChange = (data) => {
            if (data.orderId === orderId) {
                setOrderStatus(data.status);
                setLastUpdate(Date.now());
            }
        };

        const handleLocationUpdate = (data) => {
            if (data.orderId === orderId) {
                // Handle different data formats from different events
                setRiderLocation(data.location || data);
                setLastUpdate(Date.now());
            }
        };

        // Standard event
        socketService.on('order:status_changed', handleStatusChange);

        // Specific events
        socketService.on('order:confirmed', handleStatusChange);
        socketService.on('order:preparing', handleStatusChange);
        socketService.on('order:ready', handleStatusChange);
        socketService.on('order:picked_up', handleStatusChange);
        socketService.on('order:delivering', handleStatusChange);
        socketService.on('order:delivered', handleStatusChange);

        // Rider location
        socketService.on('rider:location_update', handleLocationUpdate);

        return () => {
            socketService.unsubscribeFromOrder(orderId);
            socketService.off('order:status_changed', handleStatusChange);
            socketService.off('order:confirmed', handleStatusChange);
            socketService.off('order:preparing', handleStatusChange);
            socketService.off('order:ready', handleStatusChange);
            socketService.off('order:picked_up', handleStatusChange);
            socketService.off('order:delivering', handleStatusChange);
            socketService.off('order:delivered', handleStatusChange);
            socketService.off('rider:location_update', handleLocationUpdate);
        };
    }, [orderId, isConnected]);

    // Initial fetch if current order is different or missing
    useEffect(() => {
        if (orderId && (!currentOrder || currentOrder.id !== orderId)) {
            dispatch(fetchOrderDetail(orderId));
        }
    }, [orderId, currentOrder?.id, dispatch]);

    return {
        order: currentOrder,
        isConnected,
        isLive,
        riderLocation,
        orderStatus,
        lastUpdate,
    };
};

export default useOrderUpdates;
