import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Linking,
    Alert,
    Dimensions,
    StatusBar
} from 'react-native';
import { Image } from 'expo-image';
import { useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { theme } from '../../theme';
import { fetchOrderDetail, cancelOrder, rateOrder, clearOrderError } from '../../store/slices/orderSlice';
import { reorder } from '../../store/slices/cartSlice';
import { useOrderUpdates } from '../../hooks/useOrderUpdates';
import StatusBadge from '../../components/order/StatusBadge';
import CancelOrderModal from '../../components/order/CancelOrderModal';
import RatingModal from '../../components/order/RatingModal';
import Toast from 'react-native-toast-message';
import ErrorState from '../../components/common/ErrorState';
import BouncyButton from '../../components/common/BouncyButton';


const TimelineItem = ({ label, time, isCompleted, isActive, isLast, icon }) => (
    <View style={styles.timelineItem}>
        <View style={styles.timelineLeft}>
            <View style={[
                styles.timelineDot,
                isCompleted && styles.completedDot,
                isActive && styles.activeDot
            ]}>
                {isCompleted ? (
                    <Ionicons name="checkmark" size={12} color={theme.colors.white} />
                ) : (
                    <Ionicons name={icon} size={14} color={isActive ? theme.colors.primary[500] : theme.colors.gray[400]} />
                )}
            </View>
            {!isLast && (
                <View style={[
                    styles.timelineLine,
                    isCompleted && styles.completedLine
                ]} />
            )}
        </View>
        <View style={styles.timelineRight}>
            <Text style={[
                styles.timelineLabel,
                isActive && styles.activeLabel,
                !isCompleted && !isActive && styles.pendingLabel
            ]}>
                {label}
            </Text>
            {time && <Text style={styles.timelineTime}>{format(new Date(time), 'hh:mm a')}</Text>}
        </View>
    </View>
);

const OrderDetailScreen = ({ navigation, route }) => {
    const { orderId } = route.params;
    const dispatch = useDispatch();
    const { order, isLoading, error } = useOrderUpdates(orderId);

    // Modal States
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [isActionLoading, setIsActionLoading] = useState(false);

    useEffect(() => {
        return () => dispatch(clearOrderError());
    }, [dispatch]);

    const handleCall = (number) => {
        Linking.openURL(`tel:${number}`);
    };

    const handleCancel = async (reason) => {
        setIsActionLoading(true);
        try {
            await dispatch(cancelOrder({ orderId, reason })).unwrap();
            setShowCancelModal(false);
            Toast.show({ type: 'success', text1: 'Order Cancelled' });
        } catch (err) {
            Alert.alert('Error', err);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleRate = async (reviewData) => {
        setIsActionLoading(true);
        try {
            await dispatch(rateOrder({
                restaurantId: order.restaurant.id,
                reviewData: { ...reviewData, orderId }
            })).unwrap();
            setShowRatingModal(false);
            Toast.show({ type: 'success', text1: 'Thank you for your review!' });
        } catch (err) {
            Alert.alert('Error', err);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleReorder = () => {
        Alert.alert('Reorder', 'Add items from this order to your cart?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Yes, Reorder',
                onPress: async () => {
                    setIsActionLoading(true);
                    try {
                        await dispatch(reorder({
                            restaurant: order.restaurant,
                            items: order.items
                        })).unwrap();
                        Toast.show({
                            type: 'success',
                            text1: 'Added to cart',
                            text2: 'You can now checkout with these items'
                        });
                        navigation.navigate('Cart');
                    } catch (err) {
                        Alert.alert('Error', 'Failed to reorder: ' + err);
                    } finally {
                        setIsActionLoading(false);
                    }
                }
            }
        ]);
    };

    const onRetry = () => {
        dispatch(fetchOrderDetail(orderId));
    };

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" />
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                    </TouchableOpacity>
                </View>
                <ErrorState
                    title="Order Details Unavailable"
                    message={error}
                    onRetry={onRetry}
                />
            </SafeAreaView>
        );
    }

    if (isLoading || !order) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary[500]} />
            </View>
        );
    }

    const isStatusReached = (status) => {
        const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivering', 'delivered'];
        const currentIndex = statuses.indexOf(order.status);
        const targetIndex = statuses.indexOf(status);
        return currentIndex >= targetIndex;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerText}>
                    <Text style={styles.headerTitle}>Order #{order.orderNumber}</Text>
                    <Text style={styles.headerSubtitle}>{format(new Date(order.createdAt), 'dd MMM, hh:mm a')}</Text>
                </View>
                <TouchableOpacity style={styles.helpButton}>
                    <Text style={styles.helpText}>Help</Text>
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Status Timeline Card */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <Text style={styles.cardTitle}>Status Tracking</Text>
                        <StatusBadge status={order.status} />
                    </View>
                    <View style={styles.timelineContainer}>
                        <TimelineItem
                            label="Order Placed"
                            time={order.createdAt}
                            isCompleted={isStatusReached('confirmed')}
                            isActive={order.status === 'pending'}
                            icon="document-text-outline"
                        />
                        <TimelineItem
                            label="Confirmed"
                            time={order.confirmedAt}
                            isCompleted={isStatusReached('preparing')}
                            isActive={order.status === 'confirmed'}
                            icon="checkmark-circle-outline"
                        />
                        <TimelineItem
                            label="Preparing"
                            time={order.preparingAt}
                            isCompleted={isStatusReached('ready')}
                            isActive={order.status === 'preparing'}
                            icon="restaurant-outline"
                        />
                        <TimelineItem
                            label="Out for Delivery"
                            time={order.pickedUpAt}
                            isCompleted={order.status === 'delivered'}
                            isActive={['picked_up', 'delivering'].includes(order.status)}
                            isLast
                            icon="bicycle-outline"
                        />
                    </View>
                </View>

                {/* Restaurant & Rider Card */}
                <View style={styles.card}>
                    <View style={styles.row}>
                        <Image
                            source={{ uri: order.restaurant?.logoUrl }}
                            style={styles.resLogo}
                            contentFit="cover"
                            transition={500}
                        />
                        <View style={styles.resInfo}>
                            <Text style={styles.resName}>{order.restaurant?.name}</Text>
                            <Text style={styles.resAddress} numberOfLines={1}>{order.restaurant?.addressLine1}</Text>
                        </View>
                        <BouncyButton style={styles.contactCircle} onPress={() => handleCall(order.restaurant?.phone)}>
                            <Ionicons name="call" size={20} color={theme.colors.primary[500]} />
                        </BouncyButton>
                    </View>

                    {order.rider && (
                        <>
                            <View style={styles.divider} />
                            <View style={styles.row}>
                                <Image
                                    source={{ uri: order.rider?.profilePhotoUrl || 'https://placehold.co/150' }}
                                    style={styles.riderAvatar}
                                    contentFit="cover"
                                    transition={500}
                                />
                                <View style={styles.resInfo}>
                                    <Text style={styles.resName}>{order.rider?.fullName}</Text>
                                    <Text style={styles.resAddress}>{order.rider?.vehicleType} • {order.rider?.vehicleNumber}</Text>
                                </View>
                                <BouncyButton style={styles.contactCircle} onPress={() => handleCall(order.rider?.phone)}>
                                    <Ionicons name="chatbubble-ellipses" size={20} color={theme.colors.primary[500]} />
                                </BouncyButton>
                            </View>
                        </>
                    )}
                </View>

                {/* Order Items */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Order Summary</Text>
                    {order.items?.map(item => (
                        <View key={item.id} style={styles.orderItem}>
                            <View style={styles.itemMain}>
                                <Text style={styles.itemQty}>{item.quantity}x</Text>
                                <Text style={styles.itemName}>{item.name || item.product?.name || item.menuItem?.name || item.menu_item?.name || item.dish?.name || item.itemName || 'Item'}</Text>
                            </View>

                            <Text style={styles.itemPrice}>Rs. {item.price * item.quantity}</Text>
                        </View>
                    ))}

                    <View style={styles.divider} />

                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Item Total</Text>
                        <Text style={styles.billValue}>Rs. {order.subtotal}</Text>
                    </View>
                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Delivery Fee</Text>
                        <Text style={styles.billValue}>Rs. {order.deliveryFee}</Text>
                    </View>
                    <View style={styles.billRow}>
                        <Text style={styles.billLabel}>Taxes</Text>
                        <Text style={styles.billValue}>Rs. {order.tax}</Text>
                    </View>
                    {order.discount > 0 && (
                        <View style={styles.billRow}>
                            <Text style={[styles.billLabel, { color: theme.colors.success }]}>Discount</Text>
                            <Text style={[styles.billValue, { color: theme.colors.success }]}>-Rs. {order.discount}</Text>
                        </View>
                    )}
                    <View style={[styles.billRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Grand Total</Text>
                        <Text style={styles.totalValue}>Rs. {order.total || order.totalAmount}</Text>
                    </View>
                </View>

                {/* Delivery Info */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Delivery Details</Text>
                    <View style={styles.addressBox}>
                        <View style={styles.addressIcon}>
                            <Ionicons name="location" size={20} color={theme.colors.primary[500]} />
                        </View>
                        <View style={styles.addressTexts}>
                            <Text style={styles.addrLabel}>{order.deliveryAddress?.label}</Text>
                            <Text style={styles.addrFull}>{order.deliveryAddress?.fullAddress}</Text>
                        </View>
                    </View>
                    <View style={styles.paymentBox}>
                        <Ionicons name="card-outline" size={20} color={theme.colors.gray[400]} />
                        <Text style={styles.paymentMethod}>Paid via {order.paymentMethod}</Text>
                    </View>
                </View>

                {/* Bottom Actions */}
                <View style={styles.bottomActions}>
                    {['pending', 'confirmed'].includes(order.status) && (
                        <BouncyButton
                            style={styles.cancelButton}
                            onPress={() => setShowCancelModal(true)}
                            disabled={isActionLoading}
                        >
                            <Text style={styles.cancelText}>Cancel Order</Text>
                        </BouncyButton>
                    )}
                    {order.status === 'delivered' && (
                        <View style={styles.rowActions}>
                            {!order.review && (
                                <BouncyButton
                                    style={[styles.reorderButton, { flex: 1, backgroundColor: theme.colors.white, borderWidth: 1, borderColor: theme.colors.primary[500] }]}
                                    onPress={() => setShowRatingModal(true)}
                                >
                                    <Text style={[styles.reorderText, { color: theme.colors.primary[500] }]}>Rate Order</Text>
                                </BouncyButton>
                            )}
                            <BouncyButton
                                style={[styles.reorderButton, { flex: 1, marginLeft: order.review ? 0 : 12 }]}
                                onPress={handleReorder}
                            >
                                <Text style={styles.reorderText}>Reorder Items</Text>
                            </BouncyButton>
                        </View>
                    )}
                </View>
            </ScrollView>

            <CancelOrderModal
                visible={showCancelModal}
                isLoading={isActionLoading}
                onClose={() => setShowCancelModal(false)}
                onConfirm={handleCancel}
            />

            <RatingModal
                visible={showRatingModal}
                isLoading={isActionLoading}
                restaurant={order.restaurant}
                onClose={() => setShowRatingModal(false)}
                onSubmit={handleRate}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    backButton: {
        padding: 4,
    },
    headerText: {
        flex: 1,
        marginLeft: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    helpButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: theme.colors.gray[50],
    },
    helpText: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.primary[500],
    },
    scrollContent: {
        padding: 16,
    },
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    timelineContainer: {
        paddingLeft: 4,
    },
    timelineItem: {
        flexDirection: 'row',
        height: 60,
    },
    timelineLeft: {
        width: 30,
        alignItems: 'center',
    },
    timelineDot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: theme.colors.gray[100],
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    activeDot: {
        backgroundColor: theme.colors.white,
        borderWidth: 2,
        borderColor: theme.colors.primary[500],
    },
    completedDot: {
        backgroundColor: theme.colors.primary[500],
    },
    timelineIcon: {
        fontSize: 12,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: theme.colors.gray[100],
        marginVertical: -2,
    },
    completedLine: {
        backgroundColor: theme.colors.primary[500],
    },
    timelineRight: {
        flex: 1,
        marginLeft: 12,
        justifyContent: 'flex-start',
    },
    timelineLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    activeLabel: {
        color: theme.colors.primary[500],
        fontWeight: '700',
    },
    pendingLabel: {
        color: theme.colors.textTertiary,
    },
    timelineTime: {
        fontSize: 11,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    resLogo: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.gray[50],
    },
    resInfo: {
        flex: 1,
        marginLeft: 12,
    },
    resName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    resAddress: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    contactCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.gray[100],
        marginVertical: 16,
    },
    riderAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.gray[100],
    },
    orderItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
    },
    itemMain: {
        flexDirection: 'row',
        flex: 1,
    },
    itemQty: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.primary[500],
        width: 25,
    },
    itemName: {
        fontSize: 14,
        color: theme.colors.textPrimary,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    billRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    billLabel: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    billValue: {
        fontSize: 14,
        color: theme.colors.textPrimary,
        fontWeight: '500',
    },
    totalRow: {
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '900',
        color: theme.colors.primary[500],
    },
    addressBox: {
        flexDirection: 'row',
        marginTop: 16,
    },
    addressIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressTexts: {
        marginLeft: 12,
        flex: 1,
    },
    addrLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    addrFull: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 2,
        lineHeight: 18,
    },
    paymentBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    paymentMethod: {
        marginLeft: 8,
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    bottomActions: {
        marginTop: 8,
        marginBottom: 32,
    },
    cancelButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.error,
        backgroundColor: theme.colors.white,
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.error,
    },
    reorderButton: {
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        backgroundColor: theme.colors.primary[500],
    },
    reorderText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.white,
    },
    rowActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});

export default OrderDetailScreen;
