import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { theme } from '../../theme';
import StatusBadge from './StatusBadge';
import BouncyButton from '../common/BouncyButton';

const OrderCard = ({ order, onPress, onRate, onReorder, onCancel, onTrack }) => {
    const {
        restaurant = {},
        status,
        createdAt,
        items = [],
        total,
        totalAmount,
        review
    } = order;

    return (
        <BouncyButton
            style={styles.card}
            onPress={onPress}
            activeScale={0.98}
            haptic={false}
        >
            {/* Restaurant Section */}
            <View style={styles.restaurantRow}>
                <Image
                    source={{ uri: restaurant?.logoUrl || 'https://placehold.co/150' }}
                    style={styles.logo}
                    contentFit="cover"
                    transition={500}
                />
                <View style={styles.restaurantInfo}>
                    <Text style={styles.restaurantName} numberOfLines={1}>{restaurant?.name || 'Restaurant'}</Text>
                    <Text style={styles.orderDate}>{createdAt ? format(new Date(createdAt), 'dd MMM yyyy, hh:mm a') : ''}</Text>
                </View>
                <StatusBadge status={status} />
            </View>

            {/* Items Summary */}
            <View style={styles.itemsSection}>
                <Text style={styles.itemsList} numberOfLines={1}>
                    {(items || []).slice(0, 2).map((item, idx) => (
                        <Text key={item.id || idx}>
                            {item.name || item.product?.name || item.menuItem?.name || item.menu_item?.name || item.dish?.name || item.itemName || 'Item'} x{item.quantity}{idx < Math.min((items || []).length, 2) - 1 ? ', ' : ''}
                        </Text>
                    ))}
                    {(items || []).length > 2 && (
                        <Text style={styles.moreItems}> +{(items || []).length - 2} more</Text>
                    )}
                </Text>
            </View>

            <View style={styles.divider} />

            {/* Footer Section */}
            <View style={styles.footer}>
                <View>
                    <Text style={styles.totalLabel}>Total Amount</Text>
                    <Text style={styles.totalAmount}>Rs. {total || totalAmount}</Text>
                </View>

                <View style={styles.actions}>
                    {status === 'delivered' && !review && (
                        <BouncyButton style={styles.actionButton} onPress={onRate}>
                            <Text style={styles.actionText}>Rate</Text>
                        </BouncyButton>
                    )}

                    {status === 'delivered' && (
                        <BouncyButton style={[styles.actionButton, styles.primaryAction]} onPress={onReorder}>
                            <Text style={styles.primaryActionText}>Reorder</Text>
                        </BouncyButton>
                    )}

                    {['pending', 'confirmed'].includes(status) && (
                        <BouncyButton style={[styles.actionButton, styles.dangerAction]} onPress={onCancel}>
                            <Text style={styles.dangerActionText}>Cancel</Text>
                        </BouncyButton>
                    )}

                    {['delivering', 'picked_up'].includes(status) && (
                        <BouncyButton style={[styles.actionButton, styles.primaryAction]} onPress={onTrack}>
                            <Text style={styles.primaryActionText}>Track</Text>
                        </BouncyButton>
                    )}
                </View>
            </View>
        </BouncyButton>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        ...theme.shadows.sm,
    },
    restaurantRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.gray[50],
    },
    restaurantInfo: {
        flex: 1,
        marginLeft: 12,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    orderDate: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    itemsSection: {
        marginTop: 12,
        paddingLeft: 56,
    },
    itemsList: {
        fontSize: 13,
        color: theme.colors.textSecondary,
    },
    moreItems: {
        fontWeight: '600',
        color: theme.colors.primary[500],
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.gray[100],
        marginVertical: 12,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 11,
        color: theme.colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    totalAmount: {
        fontSize: 15,
        fontWeight: '800',
        color: theme.colors.textPrimary,
        marginTop: 1,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
    },
    actionButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        minWidth: 70,
        alignItems: 'center',
    },
    actionText: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    primaryAction: {
        backgroundColor: theme.colors.primary[500],
        borderColor: theme.colors.primary[500],
    },
    primaryActionText: {
        color: theme.colors.white,
        fontSize: 13,
        fontWeight: '700',
    },
    dangerAction: {
        borderColor: theme.colors.error,
    },
    dangerActionText: {
        color: theme.colors.error,
        fontSize: 13,
        fontWeight: '700',
    },
});

export default OrderCard;
