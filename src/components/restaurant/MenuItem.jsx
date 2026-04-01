import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { theme } from '../../theme';
import { Ionicons } from '@expo/vector-icons';
import BouncyButton from '../common/BouncyButton';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withSpring, withTiming } from 'react-native-reanimated';

const MenuItem = ({ item, onPress, onAddPress }) => {
    const scale = useSharedValue(1);

    const rButtonStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
    }));

    const handleAddPress = () => {
        scale.value = withSequence(
            withSpring(1.2),
            withSpring(1)
        );
        if (onAddPress) {
            onAddPress(item);
        }
    };

    return (
        <Pressable onPress={onPress}>
            <View style={styles.container}>
                <View style={styles.infoSection}>
                    <View style={styles.nameRow}>
                        <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                        {(item.isVegetarian || item.isVegan) && (
                            <View style={styles.vegBadge}>
                                <View style={[styles.vegCircle, { backgroundColor: '#16A34A' }]} />
                            </View>
                        )}
                    </View>

                    <Text style={styles.description} numberOfLines={2}>
                        {item.description}
                    </Text>

                    <View style={styles.priceRow}>
                        {item.discountPrice ? (
                            <>
                                <Text style={styles.discountPrice}>Rs. {item.discountPrice}</Text>
                                <Text style={styles.originalPrice}>Rs. {item.price}</Text>
                            </>
                        ) : (
                            <Text style={styles.price}>Rs. {item.price}</Text>
                        )}
                    </View>
                </View>

                <View style={styles.imageSection}>
                    <Image
                        source={{ uri: item.imageUrl || 'https://placehold.co/100' }}
                        style={styles.itemImage}
                        contentFit="cover"
                        transition={500}
                    />
                    <Animated.View style={[styles.addButtonContainer, rButtonStyle]}>
                        <BouncyButton
                            style={styles.addButton}
                            onPress={handleAddPress}
                        >
                            <Ionicons name="add" size={20} color={theme.colors.white} />
                        </BouncyButton>
                    </Animated.View>
                </View>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
        justifyContent: 'space-between',
    },
    infoSection: {
        flex: 1,
        marginRight: 16,
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    itemName: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginRight: 8,
    },
    vegBadge: {
        width: 14,
        height: 14,
        borderWidth: 1,
        borderColor: '#16A34A',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 2,
    },
    vegCircle: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    description: {
        fontSize: 13,
        color: theme.colors.gray[500],
        marginBottom: 8,
        lineHeight: 18,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    price: {
        fontSize: 15,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    discountPrice: {
        fontSize: 15,
        fontWeight: 'bold',
        color: theme.colors.primary[500],
        marginRight: 6,
    },
    originalPrice: {
        fontSize: 13,
        color: theme.colors.gray[400],
        textDecorationLine: 'line-through',
    },
    imageSection: {
        position: 'relative',
    },
    itemImage: {
        width: 100,
        height: 100,
        borderRadius: 12,
        backgroundColor: theme.colors.gray[100],
    },
    addButtonContainer: {
        position: 'absolute',
        bottom: -5,
        right: -5,
    },
    addButton: {
        backgroundColor: theme.colors.primary[500],
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        borderWidth: 2,
        borderColor: theme.colors.white,
    },
});

export default MenuItem;
