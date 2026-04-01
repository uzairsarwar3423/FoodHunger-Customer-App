import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions
} from 'react-native';
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

const OrderSuccessScreen = ({ navigation, route }) => {
    const { order } = route.params || {};

    // Mock order if none provided (for testing)
    const displayOrder = order || {
        orderNumber: 'FH-12345',
        createdAt: new Date().toISOString(),
        estimatedDeliveryTime: '30-45 mins',
        total: 1250,
        restaurant: {
            name: 'Burger Lab',
            logoUrl: 'https://placehold.co/150'
        },
        deliveryAddress: {
            label: 'Home',
            fullAddress: 'H# 12, St 4, DHA Phase 5, Lahore'
        }
    };

    const restaurant = displayOrder?.restaurant || {};
    const deliveryAddress = displayOrder?.deliveryAddress || {
        label: 'Delivery Address',
        fullAddress: 'No address provided'
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Success Animation */}
                <View style={styles.animationContainer}>
                    <LottieView
                        source={require('../../../assets/animations/success.json')}
                        autoPlay
                        loop={false}
                        style={styles.animation}
                    />
                </View>

                {/* Success Message */}
                <View style={styles.messageContent}>
                    <Text style={styles.title}>Order Placed Successfully! 🎉</Text>
                    <Text style={styles.subtitle}>Your delicious meal is being prepared.</Text>
                </View>

                {/* Main Order Card */}
                <View style={styles.orderCard}>
                    <View style={styles.orderHeader}>
                        <View>
                            <Text style={styles.orderNumberLabel}>Order Number</Text>
                            <Text style={styles.orderNumber}>#{displayOrder.orderNumber || displayOrder.id || 'N/A'}</Text>
                        </View>
                        <View style={styles.timeBadge}>
                            <Ionicons name="time-outline" size={14} color={theme.colors.primary[500]} />
                            <Text style={styles.timeText}>{displayOrder.estimatedDeliveryTime}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.restaurantInfo}>
                        <Image
                            source={{ uri: restaurant.logoUrl || 'https://placehold.co/150' }}
                            style={styles.restaurantLogo}
                        />
                        <View style={styles.restaurantTextContainer}>
                            <Text style={styles.restaurantName}>{restaurant.name || 'Restaurant'}</Text>
                            <Text style={styles.placedTime}>Placed at {displayOrder.createdAt ? format(new Date(displayOrder.createdAt), 'hh:mm a') : 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.addressInfo}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="location" size={18} color={theme.colors.primary[500]} />
                        </View>
                        <View style={styles.addressTextContainer}>
                            <Text style={styles.addressLabel}>{deliveryAddress.label || 'Home'}</Text>
                            <Text style={styles.addressText} numberOfLines={1}>{deliveryAddress.fullAddress || deliveryAddress.addressLine1 || 'No address details'}</Text>
                        </View>
                    </View>
                </View>

                {/* Payment Overview */}
                <View style={styles.paymentCard}>
                    <View style={styles.paymentMain}>
                        <View style={styles.paymentMethod}>
                            <Ionicons name="cash-outline" size={20} color={theme.colors.gray[500]} />
                            <Text style={styles.paymentText}>Cash on Delivery</Text>
                        </View>
                        <Text style={styles.totalAmount}>Rs. {displayOrder.total || displayOrder.totalAmount || '0'}</Text>
                    </View>
                </View>

                <View style={styles.infoBox}>
                    <Ionicons name="information-circle-outline" size={20} color={theme.colors.gray[400]} />
                    <Text style={styles.infoText}>
                        You can track your order in the Orders section or contact support if you have any issues.
                    </Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => navigation.navigate('Orders')}
                    >
                        <Text style={styles.primaryButtonText}>Track Your Order</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => navigation.popToTop()}
                    >
                        <Text style={styles.secondaryButtonText}>Continue Shopping</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        padding: 24,
        alignItems: 'center',
    },
    animationContainer: {
        width: 200,
        height: 200,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    animation: {
        width: '100%',
        height: '100%',
    },
    messageContent: {
        alignItems: 'center',
        marginBottom: 32,
    },
    title: {
        fontSize: 24,
        fontWeight: '800',
        color: theme.colors.textPrimary,
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    orderCard: {
        backgroundColor: theme.colors.white,
        width: '100%',
        borderRadius: 20,
        padding: 20,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
        marginBottom: 16,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    orderNumberLabel: {
        fontSize: 12,
        color: theme.colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 1,
        fontWeight: '600',
    },
    orderNumber: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginTop: 2,
    },
    timeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.primary[50],
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
    },
    timeText: {
        marginLeft: 6,
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.primary[500],
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.gray[100],
        marginVertical: 16,
    },
    restaurantInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    restaurantLogo: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: theme.colors.gray[100],
    },
    restaurantTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    placedTime: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    addressInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    addressTextContainer: {
        marginLeft: 12,
        flex: 1,
    },
    addressLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    addressText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    paymentCard: {
        backgroundColor: theme.colors.white,
        width: '100%',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    paymentMain: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    paymentMethod: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paymentText: {
        marginLeft: 8,
        fontSize: 14,
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    infoBox: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginBottom: 32,
    },
    infoText: {
        marginLeft: 10,
        fontSize: 12,
        color: theme.colors.textTertiary,
        lineHeight: 18,
        flex: 1,
    },
    actions: {
        width: '100%',
        gap: 12,
    },
    primaryButton: {
        backgroundColor: theme.colors.primary[500],
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: theme.colors.primary[500],
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    primaryButtonText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
    secondaryButton: {
        backgroundColor: theme.colors.white,
        width: '100%',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    secondaryButtonText: {
        color: theme.colors.textPrimary,
        fontSize: 16,
        fontWeight: '600',
    },
});

export default OrderSuccessScreen;
