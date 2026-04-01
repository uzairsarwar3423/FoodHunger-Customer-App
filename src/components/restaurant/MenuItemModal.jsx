import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Modal,
    ScrollView,
    Image,
    Pressable,
    StyleSheet,
    SafeAreaView,
    TextInput,
    TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';

const MenuItemModal = ({ visible, item, restaurant, onClose }) => {
    const dispatch = useDispatch();
    const [quantity, setQuantity] = useState(1);
    const [selectedSize, setSelectedSize] = useState(null);
    const [selectedAddons, setSelectedAddons] = useState([]);
    const [spiceLevel, setSpiceLevel] = useState('Medium');
    const [instructions, setInstructions] = useState('');

    useEffect(() => {
        if (item?.customizations?.sizes?.length > 0) {
            setSelectedSize(item.customizations.sizes[0]);
        }
    }, [item]);

    if (!item) return null;

    const toggleAddon = (addon) => {
        if (selectedAddons.find(a => a.name === addon.name)) {
            setSelectedAddons(selectedAddons.filter(a => a.name !== addon.name));
        } else {
            setSelectedAddons([...selectedAddons, addon]);
        }
    };

    const calculateTotal = () => {
        let total = Number(item.discountPrice || item.price);
        // Addon prices (if applicable)
        const addonsTotal = selectedAddons.reduce((acc, curr) => acc + Number(curr.price || 0), 0);
        return (total + addonsTotal) * quantity;
    };

    const handleAddToCart = () => {
        const basePrice = Number(item.discountPrice || item.price);
        const addonsTotal = selectedAddons.reduce((acc, curr) => acc + Number(curr.price || 0), 0);
        const finalUnitPrice = basePrice + addonsTotal;

        const cartItem = {
            menuItemId: item.id,
            name: item.name,
            price: finalUnitPrice,
            quantity: quantity,
            customizations: {
                size: selectedSize,
                addons: selectedAddons,
                spiceLevel: spiceLevel,
                instructions: instructions
            },
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            restaurantLogoUrl: restaurant.logoUrl || restaurant.image,
            restaurantDeliveryFee: restaurant.deliveryFee || 0
        };

        dispatch(addToCart(cartItem));
        onClose();
        console.log('Item added to cart:', cartItem.name);
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Text style={styles.closeText}>✕</Text>
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Customize Item</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    <Image
                        source={{ uri: item.imageUrl || 'https://placehold.co/400x200' }}
                        style={styles.itemImage}
                    />

                    <View style={styles.itemInfo}>
                        <View style={styles.nameRow}>
                            <Text style={styles.itemName}>{item.name}</Text>
                            <Text style={styles.basePrice}>Rs. {item.discountPrice || item.price}</Text>
                        </View>
                        <Text style={styles.description}>{item.description}</Text>
                    </View>

                    {item.customizations?.sizes && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Select Size <Text style={styles.required}>*</Text></Text>
                            {item.customizations.sizes.map(size => (
                                <TouchableOpacity
                                    key={size}
                                    style={styles.optionRow}
                                    onPress={() => setSelectedSize(size)}
                                >
                                    <View style={styles.radioOuter}>
                                        {selectedSize === size && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={styles.optionLabel}>{size}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    {item.customizations?.addons && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>Add Ons</Text>
                            {item.customizations.addons.map(addon => (
                                <TouchableOpacity
                                    key={addon.name}
                                    style={styles.optionRow}
                                    onPress={() => toggleAddon(addon)}
                                >
                                    <View style={styles.checkboxOuter}>
                                        {selectedAddons.find(a => a.name === addon.name) && <Text style={styles.checkMark}>✓</Text>}
                                    </View>
                                    <View style={styles.addonLabelRow}>
                                        <Text style={styles.optionLabel}>{addon.name}</Text>
                                        <Text style={styles.addonPrice}>+Rs. {addon.price}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Spice Level</Text>
                        <View style={styles.chipGroup}>
                            {['Mild', 'Medium', 'Hot', 'Extra Hot'].map(level => (
                                <TouchableOpacity
                                    key={level}
                                    style={[styles.chip, spiceLevel === level && styles.selectedChip]}
                                    onPress={() => setSpiceLevel(level)}
                                >
                                    <Text style={[styles.chipText, spiceLevel === level && styles.selectedChipText]}>
                                        {level}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Special Instructions</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Any special requests? (Optional)"
                            multiline
                            numberOfLines={4}
                            value={instructions}
                            onChangeText={setInstructions}
                            placeholderTextColor={theme.colors.gray[400]}
                        />
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <View style={styles.quantitySelector}>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => setQuantity(Math.max(1, quantity - 1))}
                        >
                            <Text style={styles.qtyBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.quantity}>{quantity}</Text>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => setQuantity(quantity + 1)}
                        >
                            <Text style={styles.qtyBtnText}>+</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity style={styles.addBtn} onPress={handleAddToCart}>
                        <Text style={styles.addBtnText}>
                            Add to Cart • Rs. {calculateTotal()}
                        </Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    closeButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    closeText: {
        fontSize: 24,
        color: theme.colors.textPrimary,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    itemImage: {
        width: '100%',
        height: 250,
        backgroundColor: theme.colors.gray[100],
    },
    itemInfo: {
        padding: 16,
        borderBottomWidth: 8,
        borderBottomColor: theme.colors.gray[50],
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    itemName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        flex: 1,
    },
    basePrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.primary[500],
    },
    description: {
        fontSize: 14,
        color: theme.colors.gray[500],
        lineHeight: 20,
    },
    section: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        marginBottom: 16,
    },
    required: {
        color: theme.colors.error,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    radioOuter: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: theme.colors.primary[500],
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
    },
    checkboxOuter: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: theme.colors.primary[500],
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    checkMark: {
        color: theme.colors.primary[500],
        fontSize: 14,
        fontWeight: 'bold',
    },
    addonLabelRow: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    optionLabel: {
        fontSize: 15,
        color: theme.colors.textPrimary,
    },
    addonPrice: {
        fontSize: 14,
        color: theme.colors.gray[500],
    },
    chipGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.colors.gray[300],
        marginRight: 8,
        marginBottom: 8,
    },
    selectedChip: {
        backgroundColor: theme.colors.primary[50],
        borderColor: theme.colors.primary[500],
    },
    chipText: {
        fontSize: 14,
        color: theme.colors.gray[600],
    },
    selectedChipText: {
        color: theme.colors.primary[500],
        fontWeight: 'bold',
    },
    input: {
        backgroundColor: theme.colors.gray[50],
        borderRadius: 8,
        padding: 12,
        textAlignVertical: 'top',
        fontSize: 14,
        color: theme.colors.textPrimary,
    },
    footer: {
        flexDirection: 'row',
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
        alignItems: 'center',
    },
    quantitySelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[100],
        borderRadius: 8,
        padding: 4,
        marginRight: 16,
    },
    qtyBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        borderRadius: 6,
    },
    qtyBtnText: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    quantity: {
        fontSize: 18,
        fontWeight: 'bold',
        marginHorizontal: 16,
    },
    addBtn: {
        flex: 1,
        backgroundColor: theme.colors.primary[500],
        height: 48,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addBtnText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default MenuItemModal;
