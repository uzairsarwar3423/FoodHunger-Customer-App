import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Animated,
    Platform,
    ActivityIndicator,
    Linking,
    StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useNavigation, useRoute } from '@react-navigation/native';
import trackingApi from '../../api/endpoints/tracking';
import { useOrderUpdates } from '../../hooks/useOrderUpdates';
import { useRiderTracking } from '../../hooks/useRiderTracking';
import ErrorState from '../../components/common/ErrorState';
import BouncyButton from '../../components/common/BouncyButton';

const BOTTOM_SHEET_MIN_HEIGHT = 200;
const BOTTOM_SHEET_MAX_HEIGHT = 450;

const TrackOrderScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { orderId } = route.params || {};

    const mapRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [order, setOrder] = useState(null);
    const [restaurant, setRestaurant] = useState(null);
    const [deliveryAddress, setDeliveryAddress] = useState(null);
    const [deliveryRoute, setDeliveryRoute] = useState([]);
    const [isUserInteracting, setIsUserInteracting] = useState(false);

    // Sockets & Tracking Hooks
    const { riderLocation: liveRiderLocation, orderStatus: liveStatus } = useOrderUpdates(orderId);
    const { riderLat, riderLng, eta, animateRider, updateETA } = useRiderTracking();

    const [bottomSheetHeight] = useState(new Animated.Value(BOTTOM_SHEET_MIN_HEIGHT));
    const [isExpanded, setIsExpanded] = useState(false);

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [trackingRes, routeRes] = await Promise.all([
                trackingApi.getOrderTracking(orderId),
                trackingApi.getDeliveryRoute(orderId)
            ]);

            const data = trackingRes.data.data;
            setOrder(data.order);
            setRestaurant(data.order.restaurant);
            setDeliveryAddress(data.order.deliveryAddress);
            setDeliveryRoute(routeRes.data.data.route);

            // Initialize animation values
            if (data.riderLocation) {
                riderLat.setValue(data.riderLocation.latitude);
                riderLng.setValue(data.riderLocation.longitude);
            }
        } catch (error) {
            console.error('Error fetching tracking data:', error);
            setError(error.message || 'Failed to load tracking information');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (orderId) fetchData();
    }, [orderId, fetchData]);

    // Handle live updates
    useEffect(() => {
        if (liveRiderLocation) {
            animateRider(liveRiderLocation);
            updateETA(liveRiderLocation, deliveryAddress);

            if (!isUserInteracting) {
                fitToMarkers();
            }
        }
    }, [liveRiderLocation, deliveryAddress, animateRider, fitToMarkers, isUserInteracting, updateETA]);

    useEffect(() => {
        if (liveStatus && order) {
            setOrder(prev => ({ ...prev, status: liveStatus }));
        }
    }, [liveStatus, order]);

    const fitToMarkers = () => {
        if (!mapRef.current || !deliveryAddress) return;

        // Use current animated values if live location is not yet available
        const riderPos = liveRiderLocation || {
            latitude: riderLat._value,
            longitude: riderLng._value
        };

        mapRef.current.fitToCoordinates([
            { latitude: riderPos.latitude, longitude: riderPos.longitude },
            { latitude: deliveryAddress.latitude, longitude: deliveryAddress.longitude }
        ], {
            edgePadding: { top: 100, right: 50, bottom: 450, left: 50 },
            animated: true,
        });
    };

    const toggleBottomSheet = () => {
        const toValue = isExpanded ? BOTTOM_SHEET_MIN_HEIGHT : BOTTOM_SHEET_MAX_HEIGHT;
        Animated.spring(bottomSheetHeight, {
            toValue,
            friction: 8,
            useNativeDriver: false,
        }).start();
        setIsExpanded(!isExpanded);
    };

    const statusMessages = {
        pending: { icon: '⏳', message: 'Waiting for restaurant confirmation', subtitle: 'This usually takes 2-3 minutes' },
        confirmed: { icon: '✅', message: 'Order confirmed!', subtitle: 'Restaurant is preparing your food' },
        preparing: { icon: '👨‍🍳', message: 'Your food is being prepared', subtitle: 'Fresh and delicious!' },
        ready: { icon: '📦', message: 'Food is ready!', subtitle: 'Waiting for rider to pick up' },
        picked_up: { icon: '🛵', message: 'Rider picked up order', subtitle: 'On the way to you' },
        delivering: { icon: '🚚', message: 'Your order is on the way!', subtitle: 'Rider is heading to your location' },
        delivered: { icon: '✨', message: 'Order delivered!', subtitle: 'Enjoy your meal!' }
    };

    const getStatusIcon = (status) => statusMessages[status]?.icon || '❓';
    const getStatusMessage = (status) => statusMessages[status]?.message || 'Unknown Status';

    const isStepCompleted = (step) => {
        const statuses = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'delivering', 'delivered'];
        const currentIndex = statuses.indexOf(order?.status);
        const stepIndex = statuses.indexOf(step);
        return currentIndex >= stepIndex;
    };

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" />
                <View style={styles.headerOverlay}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                    </TouchableOpacity>
                </View>
                <ErrorState
                    title="Tracking Unavailable"
                    message={error}
                    onRetry={fetchData}
                />
            </SafeAreaView>
        );
    }

    if (isLoading || !order) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary[500]} />
                <Text style={{ marginTop: 10, color: theme.colors.textSecondary }}>Loading Tracking Data...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />
            {/* Map View */}
            <MapView
                ref={mapRef}
                provider={PROVIDER_GOOGLE}
                style={StyleSheet.absoluteFillObject}
                onPanDrag={() => setIsUserInteracting(true)}
                initialRegion={{
                    latitude: (restaurant?.latitude + deliveryAddress?.latitude) / 2 || 0,
                    longitude: (restaurant?.longitude + deliveryAddress?.longitude) / 2 || 0,
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
            >
                {/* Restaurant Marker */}
                {restaurant && (
                    <Marker coordinate={{ latitude: restaurant.latitude, longitude: restaurant.longitude }}>
                        <View style={[styles.customMarker, { backgroundColor: theme.colors.white }]}>
                            <Text style={{ fontSize: 20 }}>🏪</Text>
                        </View>
                    </Marker>
                )}

                {/* Delivery Address Marker */}
                {deliveryAddress && (
                    <Marker coordinate={{ latitude: deliveryAddress.latitude, longitude: deliveryAddress.longitude }}>
                        <View style={[styles.customMarker, { backgroundColor: theme.colors.primary[500] }]}>
                            <Text style={{ fontSize: 20 }}>🏠</Text>
                        </View>
                    </Marker>
                )}

                {/* Animated Rider Marker */}
                <Marker.Animated
                    coordinate={{
                        latitude: riderLat,
                        longitude: riderLng,
                    }}
                    anchor={{ x: 0.5, y: 0.5 }}
                    flat
                >
                    <View style={styles.riderMarkerContainer}>
                        <View style={styles.riderDotPulse} />
                        <View style={styles.riderMarker}>
                            <Text style={{ fontSize: 16 }}>🛵</Text>
                        </View>
                    </View>
                </Marker.Animated>

                {/* Delivery Route Polyline */}
                {deliveryRoute.length > 0 && (
                    <Polyline
                        coordinates={deliveryRoute}
                        strokeColor={theme.colors.primary[500]}
                        strokeWidth={4}
                        lineDashPattern={[5, 5]}
                    />
                )}
            </MapView>

            {/* Header Overlay */}
            <View style={styles.headerOverlay}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.orderNumberContainer}>
                    <Text style={styles.orderNumberText}>Order #{order.orderNumber}</Text>
                </View>
            </View>

            {/* Recenter Button */}
            {isUserInteracting && (
                <TouchableOpacity
                    style={styles.recenterButton}
                    onPress={() => {
                        setIsUserInteracting(false);
                        fitToMarkers();
                    }}
                >
                    <Ionicons name="locate" size={24} color={theme.colors.primary[500]} />
                    <Text style={styles.recenterText}>Recenter</Text>
                </TouchableOpacity>
            )}

            {/* Bottom Sheet Info Card */}
            <Animated.View style={[styles.bottomSheet, { height: bottomSheetHeight }]}>
                <TouchableOpacity style={styles.sheetHandleContainer} onPress={toggleBottomSheet} activeOpacity={1}>
                    <View style={styles.sheetHandle} />
                </TouchableOpacity>

                <View style={styles.sheetContent}>
                    {/* Order Status */}
                    <View style={styles.statusSection}>
                        <View style={styles.statusIconContainer}>
                            <Text style={styles.statusIcon}>{getStatusIcon(order.status)}</Text>
                        </View>
                        <View style={styles.statusTextContainer}>
                            <Text style={styles.statusMessage}>{getStatusMessage(order.status)}</Text>
                            <Text style={styles.etaText}>
                                {eta ? `Arriving in ${eta} mins` : 'Calculating ETA...'}
                            </Text>
                        </View>
                    </View>

                    {/* Progress Dots */}
                    <View style={styles.progressDots}>
                        <View style={[styles.progressDot, isStepCompleted('confirmed') && styles.progressDotCompleted]} />
                        <View style={[styles.progressLine, isStepCompleted('preparing') && styles.progressLineCompleted]} />
                        <View style={[styles.progressDot, isStepCompleted('preparing') && styles.progressDotCompleted]} />
                        <View style={[styles.progressLine, isStepCompleted('picked_up') && styles.progressLineCompleted]} />
                        <View style={[styles.progressDot, isStepCompleted('picked_up') && styles.progressDotCompleted]} />
                        <View style={[styles.progressLine, isStepCompleted('delivering') && styles.progressLineCompleted]} />
                        <View style={[styles.progressDot, order.status === 'delivering' && styles.progressDotActive]} />
                    </View>

                    {/* Rider Info (if assigned) */}
                    {order.rider && (
                        <View style={styles.infoCard}>
                            <Image
                                source={{ uri: order.rider.profilePhotoUrl }}
                                style={styles.avatar}
                                contentFit="cover"
                                transition={500}
                            />
                            <View style={styles.infoDetails}>
                                <Text style={styles.infoName}>{order.rider.fullName}</Text>
                                <Text style={styles.infoStats}>⭐ {order.rider.rating} ({order.rider.totalDeliveries} deliveries)</Text>
                                <Text style={styles.infoSub}>{order.rider.vehicleType} • {order.rider.vehicleNumber}</Text>
                            </View>
                            <BouncyButton style={styles.callButton} onPress={() => Linking.openURL(`tel:${order.rider.phone}`)}>
                                <Ionicons name="call" size={20} color={theme.colors.primary[500]} />
                            </BouncyButton>
                        </View>
                    )}

                    {/* Restaurant Info */}
                    <View style={styles.infoCard}>
                        <Image
                            source={{ uri: restaurant?.logoUrl }}
                            style={styles.avatar}
                            contentFit="cover"
                            transition={500}
                        />
                        <View style={styles.infoDetails}>
                            <Text style={styles.infoName}>{restaurant?.name}</Text>
                            <Text style={styles.infoSub}>Restaurant</Text>
                        </View>
                        <BouncyButton style={styles.callButton} onPress={() => Linking.openURL(`tel:${restaurant?.phone}`)}>
                            <Ionicons name="call" size={20} color={theme.colors.primary[500]} />
                        </BouncyButton>
                    </View>

                    {/* Delivery Address */}
                    <View style={styles.addressCard}>
                        <View style={styles.addressIconContainer}>
                            <Ionicons name="location" size={20} color={theme.colors.gray[400]} />
                        </View>
                        <View style={styles.addressInfo}>
                            <Text style={styles.addressLabel}>Delivering to {deliveryAddress?.label}</Text>
                            <Text style={styles.addressText} numberOfLines={1}>{deliveryAddress?.fullAddress}</Text>
                        </View>
                    </View>
                </View>
            </Animated.View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loaderContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
    },
    headerOverlay: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 40,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    recenterButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 120 : 100,
        right: 20,
        backgroundColor: theme.colors.white,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        zIndex: 10,
    },
    recenterText: {
        marginLeft: 8,
        fontWeight: '700',
        color: theme.colors.primary[500],
    },
    backButton: {
        width: 45,
        height: 45,
        borderRadius: 23,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    orderNumberContainer: {
        flex: 1,
        marginLeft: 15,
        backgroundColor: theme.colors.white,
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    orderNumberText: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.textPrimary,
        textAlign: 'center',
    },
    customMarker: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
        borderWidth: 2,
        borderColor: theme.colors.white,
    },
    riderMarkerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    riderMarker: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.primary[500],
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: theme.colors.white,
    },
    riderDotPulse: {
        position: 'absolute',
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.primary[500],
        opacity: 0.3,
    },
    bottomSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 10,
        zIndex: 100,
    },
    sheetHandleContainer: {
        width: '100%',
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sheetHandle: {
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: theme.colors.gray[300],
    },
    sheetContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    statusSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    statusIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusIcon: {
        fontSize: 24,
    },
    statusTextContainer: {
        marginLeft: 15,
    },
    statusMessage: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    etaText: {
        fontSize: 14,
        color: theme.colors.primary[500],
        fontWeight: '600',
        marginTop: 2,
    },
    progressDots: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 25,
        paddingHorizontal: 5,
    },
    progressDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.gray[200],
    },
    progressDotCompleted: {
        backgroundColor: theme.colors.success,
    },
    progressDotActive: {
        backgroundColor: theme.colors.primary[500],
        width: 14,
        height: 14,
        borderRadius: 7,
    },
    progressLine: {
        flex: 1,
        height: 2,
        backgroundColor: theme.colors.gray[200],
        marginHorizontal: 4,
    },
    progressLineCompleted: {
        backgroundColor: theme.colors.success,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        backgroundColor: theme.colors.gray[50],
        borderRadius: 20,
        marginBottom: 12,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
    },
    infoDetails: {
        flex: 1,
        marginLeft: 15,
    },
    infoName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    infoStats: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    infoSub: {
        fontSize: 12,
        color: theme.colors.textTertiary,
        marginTop: 2,
    },
    callButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.white,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    addressCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
        borderRadius: 20,
    },
    addressIconContainer: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressInfo: {
        flex: 1,
        marginLeft: 10,
    },
    addressLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    addressText: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
});

export default TrackOrderScreen;
