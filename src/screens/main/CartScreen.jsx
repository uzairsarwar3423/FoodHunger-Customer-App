import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StatusBar,
    Dimensions,
    ActivityIndicator,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import {
    incrementQuantity,
    decrementQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
    setDeliveryInstructions
} from '../../store/slices/cartSlice';
import CartItem from '../../components/cart/CartItem';
import CouponModal from '../../components/cart/CouponModal';
import EmptyState from '../../components/common/EmptyState';
import SwipeableRow from '../../components/common/SwipeableRow';


const CartScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { items, restaurant, subtotal, deliveryFee, tax, discount, total, appliedCoupon, deliveryInstructions, isLoading } = useSelector(state => state.cart);

    const [showCouponModal, setShowCouponModal] = useState(false);

    const handleClearCart = () => {
        dispatch(clearCart());
    };

    const handleRemoveCoupon = () => {
        dispatch(removeCoupon());
    };

    const handleDeleteItem = (itemId) => {
        dispatch(removeFromCart(itemId));
    };

    if (items.length === 0) {
        return (
            <SafeAreaView style={styles.emptyRoot}>
                <StatusBar barStyle="dark-content" />
                <EmptyState
                    icon="cart-outline"
                    title="Your cart is empty"
                    subtitle="Add items to get started"
                    actionLabel="Browse Restaurants"
                    onAction={() => navigation.navigate('Home')}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.title}>Cart</Text>
                <TouchableOpacity onPress={handleClearCart} disabled={isLoading}>
                    <Text style={[styles.clearButton, isLoading && { opacity: 0.5 }]}>Clear</Text>
                </TouchableOpacity>
            </View>

            {isLoading && items.length > 0 && (
                <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="small" color={theme.colors.primary[500]} />
                </View>
            )}

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Restaurant Info */}
                <View style={styles.restaurantBanner}>
                    <View style={styles.restaurantInfo}>
                        {restaurant?.logoUrl ? (
                            <Image
                                source={{ uri: restaurant.logoUrl }}
                                style={styles.restaurantLogo}
                                contentFit="cover"
                                transition={500}
                            />
                        ) : (
                            <View style={[styles.restaurantLogo, styles.logoPlaceholder]}>
                                <Ionicons name="restaurant" size={20} color={theme.colors.white} />
                            </View>
                        )}
                        <Text style={styles.restaurantName}>{restaurant?.name || 'Restaurant'}</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={styles.viewMenu}>+ Add more items</Text>
                    </TouchableOpacity>
                </View>

                {/* Cart Items */}
                <View style={styles.itemsSection}>
                    {items.map(item => (
                        <SwipeableRow key={item.id} onDelete={() => handleDeleteItem(item.id)} height={100}>
                            <CartItem
                                item={item}
                                onIncrement={() => dispatch(incrementQuantity(item.id))}
                                onDecrement={() => dispatch(decrementQuantity(item.id))}
                                onRemove={() => handleDeleteItem(item.id)}
                            />
                        </SwipeableRow>
                    ))}
                </View>

                {/* Delivery Instructions */}
                <View style={styles.instructionsSection}>
                    <Text style={styles.sectionLabel}>Delivery Instructions (Optional)</Text>
                    <TextInput
                        style={styles.instructionInput}
                        placeholder="E.g., Ring the bell, Leave at door..."
                        value={deliveryInstructions}
                        onChangeText={(text) => dispatch(setDeliveryInstructions(text))}
                        multiline
                        placeholderTextColor={theme.colors.gray?.[400] || '#999'}
                    />
                </View>

                {/* Coupon Section */}
                <View style={styles.couponSection}>
                    {appliedCoupon ? (
                        <View style={styles.appliedCoupon}>
                            <View style={styles.couponLeft}>
                                <Ionicons name="gift-outline" size={24} color={theme.colors.primary[500]} style={{ marginRight: 12 }} />
                                <View>
                                    <Text style={styles.couponCode}>{appliedCoupon.code}</Text>
                                    <Text style={styles.couponDiscountText}>-Rs. {discount.toFixed(2)} applied</Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={handleRemoveCoupon}>
                                <Ionicons name="close-circle" size={24} color={theme.colors.gray?.[400] || '#999'} />
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.applyCoupon}
                            onPress={() => setShowCouponModal(true)}
                        >
                            <View style={styles.couponLeft}>
                                <Ionicons name="gift-outline" size={24} color={theme.colors.primary[500]} style={{ marginRight: 12 }} />
                                <Text style={styles.applyCouponText}>Apply Coupon</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={theme.colors.gray?.[400] || '#999'} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Bill Summary */}
                <View style={styles.billSummary}>
                    <Text style={styles.summaryTitle}>Bill Summary</Text>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Item Total</Text>
                        <Text style={styles.summaryAmount}>Rs. {Number(subtotal).toFixed(2)}</Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Delivery Fee</Text>
                        <Text style={styles.summaryAmount}>Rs. {Number(deliveryFee).toFixed(2)}</Text>
                    </View>

                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Tax (5%)</Text>
                        <Text style={styles.summaryAmount}>Rs. {Number(tax).toFixed(2)}</Text>
                    </View>

                    {discount > 0 && (
                        <View style={[styles.summaryRow, styles.discountRow]}>
                            <Text style={styles.discountLabel}>Discount</Text>
                            <Text style={styles.discountAmount}>-Rs. {Number(discount).toFixed(2)}</Text>
                        </View>
                    )}

                    <View style={styles.divider} />

                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalLabel}>Total Amount</Text>
                        <Text style={styles.totalAmount}>Rs. {Number(total).toFixed(2)}</Text>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Checkout Button */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.checkoutButton}
                    onPress={() => navigation.navigate('Checkout')}
                >
                    <View style={styles.checkoutBtnContent}>
                        <View>
                            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
                            <Text style={styles.checkoutBtnSubtext}>{items.length} {items.length === 1 ? 'item' : 'items'}</Text>
                        </View>
                        <View style={styles.checkoutBtnPrice}>
                            <Text style={styles.checkoutBtnPriceText}>Rs. {total.toFixed(2)}</Text>
                            <Ionicons name="arrow-forward" size={20} color={theme.colors.white} />
                        </View>
                    </View>
                </TouchableOpacity>
            </View>

            <CouponModal
                visible={showCouponModal}
                onClose={() => setShowCouponModal(false)}
                onApply={(coupon) => dispatch(applyCoupon(coupon))}
                subtotal={subtotal}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background || '#F8F9FA',
    },
    emptyRoot: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray?.[100] || '#EEEEEE',
    },
    backButton: {
        padding: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    clearButton: {
        color: theme.colors.error || '#FF5252',
        fontWeight: '600',
        fontSize: 14,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    restaurantBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: theme.colors.white,
        marginBottom: 8,
    },
    restaurantInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    restaurantLogo: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
    },
    logoPlaceholder: {
        backgroundColor: theme.colors.primary?.[500] || '#FF5722',
        justifyContent: 'center',
        alignItems: 'center',
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    viewMenu: {
        color: theme.colors.primary?.[500] || '#FF5722',
        fontSize: 14,
        fontWeight: '600',
    },
    itemsSection: {
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    instructionsSection: {
        padding: 16,
        backgroundColor: theme.colors.white,
        marginTop: 8,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginBottom: 12,
    },
    instructionInput: {
        backgroundColor: theme.colors.gray?.[50] || '#F9F9F9',
        borderWidth: 1,
        borderColor: theme.colors.gray?.[200] || '#EEEEEE',
        borderRadius: 8,
        padding: 12,
        height: 80,
        fontSize: 14,
        color: theme.colors.textPrimary,
        textAlignVertical: 'top',
    },
    couponSection: {
        padding: 16,
        backgroundColor: theme.colors.white,
        marginTop: 8,
    },
    applyCoupon: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    appliedCoupon: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    couponLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    couponIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    applyCouponText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    couponCode: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary?.[500] || '#FF5722',
    },
    couponDiscountText: {
        fontSize: 12,
        color: theme.colors.success || '#4CAF50',
    },
    billSummary: {
        padding: 16,
        backgroundColor: theme.colors.white,
        marginTop: 8,
    },
    summaryTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 16,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    summaryLabel: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    summaryAmount: {
        fontSize: 14,
        color: theme.colors.textPrimary,
        fontWeight: '500',
    },
    discountRow: {
        marginBottom: 8,
    },
    discountLabel: {
        fontSize: 14,
        color: theme.colors.success || '#4CAF50',
        fontWeight: '500',
    },
    discountAmount: {
        fontSize: 14,
        color: theme.colors.success || '#4CAF50',
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.gray?.[100] || '#EEEEEE',
        marginVertical: 12,
    },
    totalRow: {
        marginBottom: 0,
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray?.[100] || '#EEEEEE',
        paddingBottom: Platform.OS === 'ios' ? 20 : 16,
    },
    checkoutButton: {
        backgroundColor: theme.colors.primary?.[500] || '#FF5722',
        borderRadius: 12,
        padding: 16,
        ...theme.shadows?.medium,
    },
    checkoutBtnContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    checkoutBtnText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
    checkoutBtnSubtext: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
    },
    checkoutBtnPrice: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkoutBtnPriceText: {
        color: theme.colors.white,
        fontSize: 18,
        fontWeight: '800',
        marginRight: 8,
    },
    loadingOverlay: {
        position: 'absolute',
        top: 60,
        right: 16,
        zIndex: 10,
        backgroundColor: 'rgba(255,255,255,0.8)',
        borderRadius: 20,
        padding: 4,
    }
});

export default CartScreen;
