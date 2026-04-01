import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { SkeletonPlaceholder } from './Skeleton';
import { theme } from '../../../theme';

const { width } = Dimensions.get('window');

const RestaurantCardSkeleton = ({ variant = 'horizontal' }) => {
    const isHorizontal = variant === 'horizontal';

    if (isHorizontal) {
        return (
            <View style={styles.horizontalContainer}>
                <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                    <SkeletonPlaceholder.Item>
                        {/* Image */}
                        <SkeletonPlaceholder.Item style={styles.horizontalImage} />

                        {/* Content */}
                        <SkeletonPlaceholder.Item style={styles.infoSection}>
                            {/* Title */}
                            <SkeletonPlaceholder.Item style={styles.title} />

                            {/* Meta Row */}
                            <SkeletonPlaceholder.Item style={styles.metaRow}>
                                <SkeletonPlaceholder.Item style={styles.rating} />
                                <SkeletonPlaceholder.Item style={styles.cuisine} />
                            </SkeletonPlaceholder.Item>

                            {/* Delivery Info */}
                            <SkeletonPlaceholder.Item style={styles.deliveryInfo}>
                                <SkeletonPlaceholder.Item style={styles.time} />
                                <SkeletonPlaceholder.Item style={styles.distance} />
                                <SkeletonPlaceholder.Item style={styles.fee} />
                            </SkeletonPlaceholder.Item>
                        </SkeletonPlaceholder.Item>
                    </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder>
            </View>
        );
    }

    return (
        <View style={styles.verticalContainer}>
            <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                <SkeletonPlaceholder.Item style={styles.verticalContent}>
                    {/* Image */}
                    <SkeletonPlaceholder.Item style={styles.verticalImage} />

                    {/* Info */}
                    <SkeletonPlaceholder.Item style={styles.verticalInfo}>
                        <SkeletonPlaceholder.Item style={styles.title} />
                        <SkeletonPlaceholder.Item style={styles.metaRow}>
                            <SkeletonPlaceholder.Item style={styles.rating} />
                        </SkeletonPlaceholder.Item>
                        <SkeletonPlaceholder.Item style={styles.cuisineLine} />
                        <SkeletonPlaceholder.Item style={styles.deliveryText} />
                    </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    horizontalContainer: {
        width: 280,
        marginRight: 16,
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    horizontalImage: {
        width: '100%',
        height: 160,
    },
    infoSection: {
        padding: 12,
    },
    title: {
        width: '70%',
        height: 20,
        borderRadius: 4,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    rating: {
        width: 40,
        height: 16,
        borderRadius: 4,
        marginRight: 12,
    },
    cuisine: {
        width: 80,
        height: 16,
        borderRadius: 4,
    },
    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    time: {
        width: 50,
        height: 14,
        borderRadius: 4,
        marginRight: 10,
    },
    distance: {
        width: 40,
        height: 14,
        borderRadius: 4,
        marginRight: 10,
    },
    fee: {
        width: 60,
        height: 14,
        borderRadius: 4,
    },

    // Vertical styles
    verticalContainer: {
        width: '100%',
        marginBottom: 16,
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    verticalContent: {
        flexDirection: 'row',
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
    },
    cuisineLine: {
        width: '60%',
        height: 14,
        borderRadius: 4,
        marginTop: 4,
    },
    deliveryText: {
        width: '80%',
        height: 14,
        borderRadius: 4,
        marginTop: 8,
    },
});

export default RestaurantCardSkeleton;
