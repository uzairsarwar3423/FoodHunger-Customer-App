import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SkeletonPlaceholder } from './Skeleton';
import { theme } from '../../../theme';

const MenuItemSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                <SkeletonPlaceholder.Item style={styles.content}>
                    <SkeletonPlaceholder.Item style={styles.textSection}>
                        <SkeletonPlaceholder.Item style={styles.title} />
                        <SkeletonPlaceholder.Item style={styles.description} />
                        <SkeletonPlaceholder.Item style={styles.price} />
                    </SkeletonPlaceholder.Item>
                    <SkeletonPlaceholder.Item style={styles.image} />
                </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.white,
        padding: 16,
        marginBottom: 1,
    },
    content: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    textSection: {
        flex: 1,
        marginRight: 16,
    },
    title: {
        width: '60%',
        height: 18,
        borderRadius: 4,
        marginBottom: 8,
    },
    description: {
        width: '90%',
        height: 30,
        borderRadius: 4,
        marginBottom: 12,
    },
    price: {
        width: 60,
        height: 16,
        borderRadius: 4,
    },
    image: {
        width: 100,
        height: 100,
        borderRadius: 12,
    },
});

export default MenuItemSkeleton;
