import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';

const CartItem = ({ item, onIncrement, onDecrement, onRemove }) => {
    return (
        <View style={styles.card}>
            <View style={styles.itemInfo}>
                <View style={styles.nameRow}>
                    {item.isVegetarian && <Text style={styles.vegIcon}>🌱</Text>}
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                </View>

                {/* Customizations */}
                {item.customizations && (
                    <View style={styles.customizations}>
                        {item.customizations.size && (
                            <View style={styles.customTag}>
                                <Text style={styles.customTagText}>Size: {item.customizations.size}</Text>
                            </View>
                        )}
                        {item.customizations.addons && item.customizations.addons.length > 0 && (
                            <View style={styles.customTag}>
                                <Text style={styles.customTagText}>
                                    Add-ons: {item.customizations.addons.map(a => a.name).join(', ')}
                                </Text>
                            </View>
                        )}
                        {item.customizations.spiceLevel && (
                            <View style={styles.customTag}>
                                <Text style={styles.customTagText}>🌶️ {item.customizations.spiceLevel}</Text>
                            </View>
                        )}
                    </View>
                )}

                <View style={styles.priceRow}>
                    <Text style={styles.itemPrice}>Rs. {item.price} × {item.quantity}</Text>
                    <Text style={styles.itemTotal}>Rs. {item.price * item.quantity}</Text>
                </View>
            </View>

            <View style={styles.actions}>
                <View style={styles.quantityControls}>
                    <BouncyButton
                        style={[styles.controlButton, item.quantity === 1 && styles.disabledButton]}
                        onPress={onDecrement}
                        disabled={item.quantity === 1}
                        haptic={false}
                    >
                        <Text style={styles.controlText}>-</Text>
                    </BouncyButton>

                    <Text style={styles.quantity}>{item.quantity}</Text>

                    <BouncyButton
                        style={styles.controlButton}
                        onPress={onIncrement}
                        haptic={false}
                    >
                        <Text style={styles.controlText}>+</Text>
                    </BouncyButton>
                </View>

                <BouncyButton style={styles.deleteButton} onPress={onRemove}>
                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                </BouncyButton>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        ...theme.shadows.sm,
    },
    itemInfo: {
        flex: 1,
        marginRight: 12,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    vegIcon: {
        fontSize: 12,
        marginRight: 4,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    customizations: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 4,
        marginBottom: 8,
    },
    customTag: {
        backgroundColor: theme.colors.gray[100],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        marginRight: 6,
        marginBottom: 4,
    },
    customTagText: {
        fontSize: 11,
        color: theme.colors.gray[600],
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 4,
    },
    itemPrice: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    itemTotal: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    actions: {
        alignItems: 'flex-end',
    },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[50],
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        marginBottom: 8,
    },
    controlButton: {
        width: 32,
        height: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.3,
    },
    controlText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.primary[500],
    },
    quantity: {
        fontSize: 16,
        fontWeight: '600',
        paddingHorizontal: 8,
        minWidth: 24,
        textAlign: 'center',
    },
    deleteButton: {
        padding: 4,
    },
});

export default CartItem;
