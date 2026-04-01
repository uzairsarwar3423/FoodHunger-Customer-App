import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ScrollView,
    Alert,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import { fetchOrders, clearOrderError, cancelOrder, rateOrder } from '../../store/slices/orderSlice';
import OrderCard from '../../components/order/OrderCard';
import CancelOrderModal from '../../components/order/CancelOrderModal';
import RatingModal from '../../components/order/RatingModal';
import { reorder } from '../../store/slices/cartSlice';
import Toast from 'react-native-toast-message';
import OrderCardSkeleton from '../../components/common/skeletons/OrderCardSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';

const FILTER_TABS = [
    { id: 'all', label: 'All Orders' },
    { id: 'active', label: 'Active' },
    { id: 'completed', label: 'Completed' },
    { id: 'cancelled', label: 'Cancelled' },
];

const OrdersScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { orders, isLoading, error } = useSelector(state => state.order);
    const [activeFilter, setActiveFilter] = useState('all');
    const [refreshing, setRefreshing] = useState(false);
    const [cancelModalVisible, setCancelModalVisible] = useState(false);
    const [ratingModalVisible, setRatingModalVisible] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const loadOrders = useCallback((filter = activeFilter) => {
        dispatch(fetchOrders({ status: filter === 'all' ? undefined : filter }));
    }, [dispatch, activeFilter]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadOrders();
        setRefreshing(false);
    };

    const handleCancelOrder = async (reason) => {
        try {
            await dispatch(cancelOrder({ orderId: selectedOrder.id, reason })).unwrap();
            setCancelModalVisible(false);
            Toast.show({
                type: 'success',
                text1: 'Order Cancelled',
                text2: 'Your order has been cancelled successfully.'
            });
            loadOrders();
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to cancel order'
            });
        }
    };

    const handleRateOrder = async (rating, comment) => {
        try {
            await dispatch(rateOrder({ orderId: selectedOrder.id, rating, comment })).unwrap();
            setRatingModalVisible(false);
            Toast.show({
                type: 'success',
                text1: 'Feedback Received',
                text2: 'Thank you for rating your experience!'
            });
            loadOrders();
        } catch (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error.message || 'Failed to submit rating'
            });
        }
    };

    const handleReorder = (order) => {
        Alert.alert(
            'Reorder',
            'Would you like to add these items to your cart?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Add to Cart',
                    onPress: () => {
                        dispatch(reorder(order.items));
                        navigation.navigate('Cart');
                    }
                }
            ]
        );
    };

    const renderEmptyState = () => (
        <EmptyState
            icon="receipt-outline"
            title={`No ${activeFilter !== 'all' ? activeFilter : ''} orders yet`}
            subtitle="Hungry? Start exploring best restaurants around you!"
            actionLabel="Browse Restaurants"
            onAction={() => navigation.navigate('Home')}
        />
    );

    const filteredOrders = orders.filter(order => {
        if (activeFilter === 'all') return true;
        if (activeFilter === 'active') return ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(order.status);
        return order.status === activeFilter;
    });

    const renderItem = useCallback(({ item }) => (
        <OrderCard
            order={item}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            onCancel={() => {
                setSelectedOrder(item);
                setCancelModalVisible(true);
            }}
            onRate={() => {
                setSelectedOrder(item);
                setRatingModalVisible(true);
            }}
            onReorder={() => handleReorder(item)}
        />
    ), [navigation, handleReorder]);

    if (isLoading && orders.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>My Orders</Text>
                </View>
                <ScrollView contentContainerStyle={styles.skeletonList}>
                    {[1, 2, 3, 4].map(i => <OrderCardSkeleton key={i} />)}
                </ScrollView>
            </SafeAreaView>
        );
    }

    if (error && orders.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>My Orders</Text>
                </View>
                <ErrorState
                    title="Could not load orders"
                    message={error}
                    onRetry={() => {
                        dispatch(clearOrderError());
                        loadOrders();
                    }}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Orders</Text>
            </View>

            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    {FILTER_TABS.map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[styles.filterTab, activeFilter === tab.id && styles.activeFilterTab]}
                            onPress={() => setActiveFilter(tab.id)}
                        >
                            <Text style={[styles.filterLabel, activeFilter === tab.id && styles.activeFilterLabel]}>
                                {tab.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <FlatList
                data={filteredOrders}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContainer}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary[500]}
                        colors={[theme.colors.primary[500]]}
                        progressViewOffset={Platform.OS === 'ios' ? 0 : 20}
                    />
                }
                initialNumToRender={8}
                windowSize={5}
                removeClippedSubviews={true}
            />

            <CancelOrderModal
                visible={cancelModalVisible}
                onClose={() => setCancelModalVisible(false)}
                onConfirm={handleCancelOrder}
            />

            <RatingModal
                visible={ratingModalVisible}
                onClose={() => setRatingModalVisible(false)}
                onSubmit={handleRateOrder}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.gray[50],
    },
    header: {
        backgroundColor: theme.colors.white,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    filterContainer: {
        backgroundColor: theme.colors.white,
        paddingVertical: 12,
    },
    filterScroll: {
        paddingHorizontal: 16,
    },
    filterTab: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 10,
        backgroundColor: theme.colors.gray[100],
    },
    activeFilterTab: {
        backgroundColor: theme.colors.primary[500],
    },
    filterLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    activeFilterLabel: {
        color: theme.colors.white,
    },
    listContainer: {
        padding: 16,
        paddingBottom: 32,
        flexGrow: 1,
    },
    skeletonList: {
        padding: 16,
    },
});

export default OrdersScreen;
