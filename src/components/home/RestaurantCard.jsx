import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';
import FavoriteButton from '../common/FavoriteButton';
import Card from '../common/Card';

const RestaurantCard = ({ restaurant, variant = 'horizontal', onPress }) => {
    const isHorizontal = variant === 'horizontal';

    const renderFavoriteButton = () => (
        <FavoriteButton
            isFavorite={restaurant.isFavorite}
            onPress={() => { /* Toggle logic */ }}
            size={20}
            style={isHorizontal ? styles.favoriteButton : {}}
        />
    );

    if (isHorizontal) {
        return (
            <BouncyButton onPress={onPress} activeOpacity={0.9} haptic={false}>
                <Card style={styles.horizontalCard} elevation="md">
                    <View style={styles.imageContainer}>
                        <Image
                            source={{ uri: restaurant.image }}
                            style={styles.horizontalImage}
                            contentFit="cover"
                            transition={500}
                        />
                        <View style={styles.discountBadge}>
                            <Text style={styles.discountText}>{restaurant.discount || '20% OFF'}</Text>
                        </View>
                        {renderFavoriteButton()}
                    </View>
                    <View style={styles.infoSection}>
                        <Text style={styles.restaurantName} numberOfLines={1}>{restaurant.name}</Text>
                        <View style={styles.metaRow}>
                            <Ionicons name="star" size={14} color={theme.colors.warning} />
                            <Text style={styles.ratingText}>{restaurant.rating}</Text>
                            <Text style={styles.dot}>•</Text>
                            <Text style={styles.cuisineText} numberOfLines={1}>{restaurant.cuisine}</Text>
                        </View>
                        <View style={styles.deliveryInfo}>
                            <Ionicons name="time-outline" size={14} color={theme.colors.gray[500]} />
                            <Text style={styles.deliveryText}>{restaurant.deliveryTime} mins</Text>
                            <Text style={styles.dot}>•</Text>
                            <Ionicons name="location-outline" size={14} color={theme.colors.gray[500]} />
                            <Text style={styles.deliveryText}>{restaurant.distance} km</Text>
                            <Text style={styles.dot}>•</Text>
                            <Text style={styles.deliveryText}>Rs. {restaurant.deliveryFee}</Text>
                        </View>
                    </View>
                </Card>
            </BouncyButton>
        );
    }

    return (
        <BouncyButton onPress={onPress} activeOpacity={0.9} haptic={false}>
            <Card style={styles.verticalCard} elevation="sm">
                <Image
                    source={{ uri: restaurant.image }}
                    style={styles.verticalImage}
                    contentFit="cover"
                    transition={500}
                />
                <View style={styles.verticalInfo}>
                    <View style={styles.vHeader}>
                        <Text style={styles.restaurantName} numberOfLines={1}>{restaurant.name}</Text>
                        {renderFavoriteButton()}
                    </View>
                    <View style={styles.metaRow}>
                        <Ionicons name="star" size={14} color={theme.colors.warning} />
                        <Text style={styles.ratingText}>{restaurant.rating} ({restaurant.reviewCount}+)</Text>
                    </View>
                    <Text style={styles.cuisineText} numberOfLines={1}>{restaurant.cuisine}</Text>
                    <View style={styles.vFooter}>
                        <Text style={styles.deliveryText}>{restaurant.deliveryTime} mins • {restaurant.deliveryFee === 0 ? 'Free Delivery' : `Rs. ${restaurant.deliveryFee}`}</Text>
                    </View>
                    {restaurant.offer && (
                        <View style={styles.offerBadge}>
                            <Ionicons name="gift-outline" size={14} color={theme.colors.primary[600]} style={{ marginRight: 4 }} />
                            <Text style={styles.offerText}>{restaurant.offer}</Text>
                        </View>
                    )}
                </View>
            </Card>
        </BouncyButton>
    );
};

const styles = StyleSheet.create({
    horizontalCard: {
        width: 280,
        marginRight: 16,
        padding: 0,
        overflow: 'hidden',
    },
    imageContainer: {
        width: '100%',
        height: 160,
        position: 'relative',
    },
    horizontalImage: {
        width: '100%',
        height: '100%',
    },
    discountBadge: {
        position: 'absolute',
        top: 12,
        left: 12,
        backgroundColor: theme.colors.primary[500],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    discountText: {
        color: theme.colors.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    favoriteButton: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 20,
        padding: 6,
    },
    infoSection: {
        padding: 12,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.textPrimary,
        fontFamily: theme.typography.fontFamily.primary,
        marginBottom: 4,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    ratingText: {
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 4,
        color: theme.colors.textPrimary,
    },
    dot: {
        marginHorizontal: 6,
        color: theme.colors.gray[400],
    },
    cuisineText: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        flex: 1,
    },
    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    deliveryText: {
        fontSize: 12,
        color: theme.colors.gray[500],
        marginLeft: 4,
    },

    // Vertical styles
    verticalCard: {
        flexDirection: 'row',
        width: '100%',
        marginBottom: 16,
        padding: 12,
        alignItems: 'center',
    },
    verticalImage: {
        width: 100,
        height: 100,
        borderRadius: 12,
    },
    verticalInfo: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'space-between',
    },
    vHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    vFooter: {
        marginTop: 4,
    },
    offerBadge: {
        backgroundColor: theme.colors.primary[50],
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginTop: 8,
        alignSelf: 'flex-start',
        flexDirection: 'row',
        alignItems: 'center',
    },
    offerText: {
        fontSize: 11,
        color: theme.colors.primary[600],
        fontWeight: '500',
    },
});

export default RestaurantCard;
