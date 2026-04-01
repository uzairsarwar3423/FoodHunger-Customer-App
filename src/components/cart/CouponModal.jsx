import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    TouchableOpacity,
    TextInput,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    FlatList
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { format } from 'date-fns';

const MOCK_COUPONS = [
    {
        code: 'WELCOME50',
        value: 50,
        type: 'percentage',
        description: 'Get 50% OFF on your first order',
        minOrderValue: 200,
        maxDiscount: 150,
        validUntil: new Date(2026, 11, 31).toISOString(),
    },
    {
        code: 'FOODIE100',
        value: 100,
        type: 'fixed',
        description: 'Flat Rs. 100 OFF on orders above Rs. 500',
        minOrderValue: 500,
        validUntil: new Date(2026, 5, 30).toISOString(),
    },
    {
        code: 'FREEDEL',
        value: 50,
        type: 'fixed',
        description: 'Free delivery on your order',
        minOrderValue: 300,
        validUntil: new Date(2026, 3, 15).toISOString(),
    }
];

const CouponModal = ({ visible, onClose, onApply, subtotal }) => {
    const [couponCode, setCouponCode] = useState('');
    const [error, setError] = useState('');

    const handleApplyManual = () => {
        if (!couponCode.trim()) {
            setError('Please enter a coupon code');
            return;
        }

        const coupon = MOCK_COUPONS.find(c => c.code.toUpperCase() === couponCode.toUpperCase());

        if (!coupon) {
            setError('Invalid coupon code');
            return;
        }

        if (subtotal < coupon.minOrderValue) {
            setError(`Min order value for this coupon is Rs. ${coupon.minOrderValue}`);
            return;
        }

        setError('');
        onApply(coupon);
        onClose();
    };

    const handleApplySelect = (coupon) => {
        if (subtotal < coupon.minOrderValue) {
            setError(`Min order value for this coupon is Rs. ${coupon.minOrderValue}`);
            return;
        }
        setError('');
        onApply(coupon);
        onClose();
    };

    const formatDate = (dateString) => {
        try {
            return format(new Date(dateString), 'MMM dd, yyyy');
        } catch (e) {
            return dateString;
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Apply Coupon</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.inputSection}>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChangeText={(text) => {
                            setCouponCode(text);
                            setError('');
                        }}
                        autoCapitalize="characters"
                        placeholderTextColor={theme.colors.gray?.[400] || '#999'}
                    />
                    <TouchableOpacity style={styles.applyButton} onPress={handleApplyManual}>
                        <Text style={styles.applyButtonText}>Apply</Text>
                    </TouchableOpacity>
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    <Text style={styles.sectionTitle}>Available Coupons</Text>

                    {MOCK_COUPONS.map((coupon) => (
                        <View key={coupon.code} style={styles.couponCard}>
                            <View style={styles.couponHeader}>
                                <View style={styles.codeContainer}>
                                    <Text style={styles.couponCode}>{coupon.code}</Text>
                                </View>
                                <Text style={styles.couponDiscount}>
                                    {coupon.type === 'percentage'
                                        ? `${coupon.value}% OFF`
                                        : `Rs. ${coupon.value} OFF`
                                    }
                                </Text>
                            </View>

                            <Text style={styles.couponDescription}>
                                {coupon.description}
                            </Text>

                            <View style={styles.couponTerms}>
                                <Text style={styles.termText}>• Min order: Rs. {coupon.minOrderValue}</Text>
                                {coupon.maxDiscount && (
                                    <Text style={styles.termText}>• Max discount: Rs. {coupon.maxDiscount}</Text>
                                )}
                                <Text style={styles.termText}>• Valid till {formatDate(coupon.validUntil)}</Text>
                            </View>

                            <TouchableOpacity
                                style={[
                                    styles.selectButton,
                                    subtotal < coupon.minOrderValue && styles.disabledSelectButton
                                ]}
                                onPress={() => handleApplySelect(coupon)}
                            >
                                <Text style={styles.selectButtonText}>Apply</Text>
                            </TouchableOpacity>
                        </View>
                    ))}
                    <View style={{ height: 40 }} />
                </ScrollView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background || '#F8F9FA',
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
    closeButton: {
        padding: 4,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    inputSection: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: theme.colors.white,
        marginTop: 12,
        alignItems: 'center',
    },
    input: {
        flex: 1,
        height: 48,
        borderWidth: 1,
        borderColor: theme.colors.gray?.[200] || '#EEEEEE',
        borderRadius: 8,
        paddingHorizontal: 12,
        fontSize: 16,
        color: theme.colors.textPrimary,
        backgroundColor: theme.colors.gray?.[50] || '#F9F9F9',
    },
    applyButton: {
        marginLeft: 12,
        backgroundColor: theme.colors.primary?.[500] || '#FF5722',
        paddingHorizontal: 16,
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    applyButtonText: {
        color: theme.colors.white,
        fontWeight: '700',
        fontSize: 16,
    },
    errorText: {
        color: theme.colors.error || '#FF5252',
        fontSize: 14,
        paddingHorizontal: 16,
        marginTop: 4,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 16,
    },
    couponCard: {
        backgroundColor: theme.colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.colors.gray?.[100] || '#EEEEEE',
        ...theme.shadows?.small,
    },
    couponHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    codeContainer: {
        backgroundColor: '#FFF3E0', // Light orange
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 4,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: theme.colors.primary?.[500] || '#FF5722',
    },
    couponCode: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary?.[500] || '#FF5722',
    },
    couponDiscount: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.success || '#4CAF50',
    },
    couponDescription: {
        fontSize: 14,
        color: theme.colors.textPrimary,
        marginBottom: 8,
        lineHeight: 20,
    },
    couponTerms: {
        marginBottom: 16,
    },
    termText: {
        fontSize: 12,
        color: theme.colors.textSecondary || '#666',
        marginBottom: 2,
    },
    selectButton: {
        height: 40,
        backgroundColor: theme.colors.primary?.[500] || '#FF5722',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledSelectButton: {
        backgroundColor: theme.colors.gray?.[300] || '#CCCCCC',
    },
    selectButtonText: {
        color: theme.colors.white,
        fontWeight: '700',
        fontSize: 14,
    },
});

export default CouponModal;
