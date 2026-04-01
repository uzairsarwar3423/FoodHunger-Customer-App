import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import { clearOrderError, placeOrder } from '../../store/slices/orderSlice';
import { clearCart, syncCartToStorage } from '../../store/slices/cartSlice';
import Toast from 'react-native-toast-message';
import BouncyButton from '../../components/common/BouncyButton';
import socketService from '../../services/socketService';

const CheckoutScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { items, restaurant, subtotal, deliveryFee, tax, discount, total } = useSelector(state => state.cart);
    const { selectedAddress } = useSelector(state => state.address);
    const { isPlacingOrder, error } = useSelector(state => state.order);

    const [deliveryTime, setDeliveryTime] = useState('now');
    const [paymentMethod, setPaymentMethod] = useState('CASH');
    const [instructions, setInstructions] = useState('');
    const [agreedToTerms, setAgreedToTerms] = useState(false);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Order Failed',
                text2: error,
            });
            dispatch(clearOrderError());
        }
    }, [error, dispatch]);

    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            Alert.alert('Address Required', 'Please select a delivery address.');
            return;
        }

        if (!agreedToTerms) {
            Alert.alert('Agreement Required', 'Please agree to the Terms & Conditions.');
            return;
        }

        const validItems = items.every(item => item.menuItemId);
        if (!validItems) {
            console.error('Cart contains items without menuItemId:', items);
            Toast.show({
                type: 'error',
                text1: 'Order Error',
                text2: 'Some items in your cart are invalid. Please clear cart and try again.'
            });
            return;
        }

        // Removed pre-sync to ensure Order API is called first as per user request


        const orderData = {
            restaurantId: restaurant.id,
            deliveryAddressId: selectedAddress.id,
            paymentMethod,
            items: items.map(item => ({
                menuItemId: item.menuItemId,
                quantity: item.quantity
            }))
        };


        try {
            const resultAction = await dispatch(placeOrder(orderData));
            if (placeOrder.fulfilled.match(resultAction)) {
                // Handle nested data and ensure address is passed
                let orderResult = resultAction.payload.data || resultAction.payload;

                // Clone to avoid "object is not extensible" error if it's frozen
                orderResult = { ...orderResult };

                // Fallback: If backend didn't return deliveryAddress object, attach selectedAddress
                if (!orderResult.deliveryAddress && selectedAddress) {
                    orderResult.deliveryAddress = selectedAddress;
                }

                // Subscribe to socket updates for the new order
                if (orderResult?.id) {
                    socketService.subscribeToOrder(orderResult.id);
                }

                navigation.replace('OrderSuccess', { order: orderResult });
            }
        } catch (err) {
            console.error('Order placement error:', err);
        }
    };

    const SectionHeader = ({ icon, title, onAction, actionText }) => (
        <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
                <Ionicons name={icon} size={20} color={theme.colors.primary[500]} />
                <Text style={styles.sectionTitle}>{title}</Text>
            </View>
            {onAction && (
                <BouncyButton onPress={onAction}>
                    <Text style={styles.actionText}>{actionText || 'Change'}</Text>
                </BouncyButton>
            )}
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Delivery Address */}
                <View style={styles.section}>
                    <SectionHeader
                        icon="location-outline"
                        title="Delivery Address"
                        onAction={() => navigation.navigate('SelectAddress')}
                    />
                    {selectedAddress ? (
                        <View style={styles.addressInfo}>
                            <Text style={styles.addressLabel}>{selectedAddress.label}</Text>
                            <Text style={styles.addressText} numberOfLines={2}>{selectedAddress.fullAddress}</Text>
                            {selectedAddress.deliveryInstructions && (
                                <Text style={styles.instructionsText}>Note: {selectedAddress.deliveryInstructions}</Text>
                            )}
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={styles.emptyAddress}
                            onPress={() => navigation.navigate('SelectAddress')}
                        >
                            <Text style={styles.emptyAddressText}>Select a delivery address</Text>
                            <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Delivery Time */}
                <View style={styles.section}>
                    <SectionHeader icon="time-outline" title="Delivery Time" />
                    <View style={styles.timeOptions}>
                        <TouchableOpacity
                            style={[styles.timeOption, deliveryTime === 'now' && styles.selectedTime]}
                            onPress={() => setDeliveryTime('now')}
                        >
                            <Ionicons
                                name={deliveryTime === 'now' ? 'radio-button-on' : 'radio-button-off'}
                                size={20}
                                color={deliveryTime === 'now' ? theme.colors.primary[500] : theme.colors.gray[400]}
                            />
                            <View style={styles.timeLabelContent}>
                                <Text style={styles.timeLabel}>Deliver Now</Text>
                                <Text style={styles.timeSublabel}>30-40 mins</Text>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.timeOption, deliveryTime === 'schedule' && styles.selectedTime]}
                            onPress={() => setDeliveryTime('schedule')}
                        >
                            <Ionicons
                                name={deliveryTime === 'schedule' ? 'radio-button-on' : 'radio-button-off'}
                                size={20}
                                color={deliveryTime === 'schedule' ? theme.colors.primary[500] : theme.colors.gray[400]}
                            />
                            <View style={styles.timeLabelContent}>
                                <Text style={styles.timeLabel}>Schedule</Text>
                                <Text style={styles.timeSublabel}>Pick time</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Payment Method */}
                <View style={styles.section}>
                    <SectionHeader icon="card-outline" title="Payment Method" />
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === 'CASH' && styles.selectedPayment]}
                        onPress={() => setPaymentMethod('CASH')}
                    >
                        <View style={styles.paymentMain}>
                            <Ionicons name="cash-outline" size={24} color={theme.colors.primary[500]} />
                            <Text style={styles.paymentLabel}>Cash on Delivery</Text>
                        </View>
                        {paymentMethod === 'CASH' && <Ionicons name="checkmark" size={20} color={theme.colors.primary[500]} />}
                    </TouchableOpacity>

                    <View style={[styles.paymentOption, styles.disabledPayment]}>
                        <View style={styles.paymentMain}>
                            <Ionicons name="phone-portrait-outline" size={24} color={theme.colors.gray[400]} />
                            <Text style={[styles.paymentLabel, styles.disabledText]}>JazzCash</Text>
                        </View>
                        <View style={styles.comingSoonBadge}>
                            <Text style={styles.comingSoonText}>Soon</Text>
                        </View>
                    </View>

                    <View style={[styles.paymentOption, styles.disabledPayment]}>
                        <View style={styles.paymentMain}>
                            <Ionicons name="card-outline" size={24} color={theme.colors.gray[400]} />
                            <Text style={[styles.paymentLabel, styles.disabledText]}>EasyPaisa</Text>
                        </View>
                        <View style={styles.comingSoonBadge}>
                            <Text style={styles.comingSoonText}>Soon</Text>
                        </View>
                    </View>
                </View>

                {/* Order Summary */}
                <View style={styles.section}>
                    <SectionHeader icon="cart-outline" title={`Order Summary (${items.length} items)`} />
                    <View style={styles.itemsList}>
                        {items.map((item, index) => (
                            <View key={item.id} style={[styles.orderItem, index === items.length - 1 && { borderBottomWidth: 0 }]}>
                                <View style={styles.itemMain}>
                                    <Text style={styles.itemName}>{item.name}</Text>
                                    <View style={styles.qtyContainer}>
                                        <Text style={styles.qtyText}>x{item.quantity}</Text>
                                    </View>
                                </View>
                                <Text style={styles.itemPrice}>Rs. {item.price * item.quantity}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Special Instructions */}
                <View style={styles.section}>
                    <SectionHeader icon="create-outline" title="Special Instructions" />
                    <TextInput
                        style={styles.textArea}
                        placeholder="Add any special requests for the restaurant or rider..."
                        placeholderTextColor={theme.colors.gray[400]}
                        multiline
                        numberOfLines={4}
                        value={instructions}
                        onChangeText={setInstructions}
                        maxLength={200}
                    />
                    <Text style={styles.charCount}>{instructions.length}/200</Text>
                </View>

                {/* Bill Details */}
                <View style={styles.section}>
                    <SectionHeader icon="wallet-outline" title="Bill Details" />
                    <View style={styles.billContainer}>
                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>Item Total</Text>
                            <Text style={styles.billValue}>Rs. {subtotal}</Text>
                        </View>
                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>Delivery Fee</Text>
                            <Text style={styles.billValue}>Rs. {deliveryFee}</Text>
                        </View>
                        <View style={styles.billRow}>
                            <Text style={styles.billLabel}>Tax & Charges</Text>
                            <Text style={styles.billValue}>Rs. {tax}</Text>
                        </View>
                        {discount > 0 && (
                            <View style={styles.billRow}>
                                <Text style={[styles.billLabel, { color: theme.colors.success }]}>Discount</Text>
                                <Text style={[styles.billValue, { color: theme.colors.success }]}>-Rs. {discount}</Text>
                            </View>
                        )}
                        <View style={[styles.billRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Grand Total</Text>
                            <Text style={styles.totalValue}>Rs. {total}</Text>
                        </View>
                    </View>
                </View>

                {/* Terms */}
                <View style={styles.termsRow}>
                    <TouchableOpacity
                        style={[styles.checkbox, agreedToTerms && styles.checkboxActive]}
                        onPress={() => setAgreedToTerms(!agreedToTerms)}
                    >
                        {agreedToTerms && <Ionicons name="checkmark" size={16} color={theme.colors.white} />}
                    </TouchableOpacity>
                    <Text style={styles.termsText}>
                        I agree to the <Text style={styles.linkText}>Terms & Conditions</Text>
                    </Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <BouncyButton
                    style={[
                        styles.placeOrderButton,
                        (!agreedToTerms || isPlacingOrder) && styles.disabledButton
                    ]}
                    onPress={handlePlaceOrder}
                    disabled={!agreedToTerms || isPlacingOrder}
                >
                    {isPlacingOrder ? (
                        <ActivityIndicator color={theme.colors.white} />
                    ) : (
                        <View style={styles.buttonContent}>
                            <View>
                                <Text style={styles.buttonText}>Place Order</Text>
                                <Text style={styles.buttonSubtext}>{items.length} items</Text>
                            </View>
                            <Text style={styles.buttonAmount}>Rs. {total}</Text>
                        </View>
                    )}
                </BouncyButton>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    scrollContent: {
        padding: 16,
    },
    section: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginLeft: 8,
    },
    actionText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
        fontSize: 14,
    },
    addressInfo: {
        backgroundColor: theme.colors.gray[50],
        padding: 12,
        borderRadius: 12,
    },
    addressLabel: {
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 4,
    },
    addressText: {
        color: theme.colors.textSecondary,
        fontSize: 14,
        lineHeight: 20,
    },
    instructionsText: {
        fontSize: 12,
        color: theme.colors.primary[500],
        marginTop: 6,
        fontStyle: 'italic',
    },
    emptyAddress: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        borderRadius: 12,
        borderStyle: 'dashed',
    },
    emptyAddressText: {
        color: theme.colors.gray[400],
    },
    timeOptions: {
        flexDirection: 'row',
        gap: 12,
    },
    timeOption: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    selectedTime: {
        borderColor: theme.colors.primary[500],
        backgroundColor: theme.colors.primary[50],
    },
    timeLabelContent: {
        marginLeft: 8,
    },
    timeLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    timeSublabel: {
        fontSize: 11,
        color: theme.colors.textSecondary,
    },
    paymentOption: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
        marginBottom: 8,
    },
    selectedPayment: {
        borderColor: theme.colors.primary[500],
        backgroundColor: theme.colors.primary[50],
    },
    paymentMain: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    paymentLabel: {
        marginLeft: 12,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    disabledPayment: {
        backgroundColor: theme.colors.gray[50],
        borderColor: theme.colors.gray[100],
        opacity: 0.6,
    },
    disabledText: {
        color: theme.colors.gray[400],
    },
    comingSoonBadge: {
        backgroundColor: theme.colors.gray[200],
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    comingSoonText: {
        fontSize: 10,
        color: theme.colors.gray[600],
        fontWeight: '700',
    },
    itemsList: {
        marginTop: 4,
    },
    orderItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    itemMain: {
        flex: 1,
    },
    itemName: {
        fontSize: 14,
        color: theme.colors.textPrimary,
        fontWeight: '500',
    },
    qtyContainer: {
        marginTop: 2,
    },
    qtyText: {
        fontSize: 12,
        color: theme.colors.textSecondary,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    textArea: {
        backgroundColor: theme.colors.gray[50],
        borderRadius: 12,
        padding: 12,
        height: 100,
        textAlignVertical: 'top',
        color: theme.colors.textPrimary,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    charCount: {
        fontSize: 11,
        color: theme.colors.gray[400],
        textAlign: 'right',
        marginTop: 4,
    },
    billContainer: {
        marginTop: 4,
    },
    billRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    billLabel: {
        color: theme.colors.textSecondary,
        fontSize: 14,
    },
    billValue: {
        color: theme.colors.textPrimary,
        fontSize: 14,
        fontWeight: '500',
    },
    totalRow: {
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
        paddingTop: 12,
        marginTop: 4,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    totalValue: {
        fontSize: 18,
        fontWeight: '800',
        color: theme.colors.primary[500],
    },
    termsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 32,
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: theme.colors.primary[500],
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    checkboxActive: {
        backgroundColor: theme.colors.primary[500],
    },
    termsText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    linkText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    footer: {
        backgroundColor: theme.colors.white,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    placeOrderButton: {
        backgroundColor: theme.colors.primary[500],
        borderRadius: 16,
        padding: 16,
        justifyContent: 'center',
    },
    disabledButton: {
        backgroundColor: theme.colors.gray[300],
    },
    buttonContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    buttonText: {
        color: theme.colors.white,
        fontSize: 18,
        fontWeight: '800',
    },
    buttonSubtext: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 12,
        fontWeight: '600',
    },
    buttonAmount: {
        color: theme.colors.white,
        fontSize: 20,
        fontWeight: '800',
    },
});

export default CheckoutScreen;
