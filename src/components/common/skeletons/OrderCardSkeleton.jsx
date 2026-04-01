import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SkeletonPlaceholder } from './Skeleton';
import { theme } from '../../../theme';

const OrderCardSkeleton = () => {
    return (
        <View style={styles.card}>
            <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                <SkeletonPlaceholder.Item>
                    {/* Header Section */}
                    <SkeletonPlaceholder.Item style={styles.header}>
                        <SkeletonPlaceholder.Item style={styles.logo} />
                        <SkeletonPlaceholder.Item style={styles.headerInfo}>
                            <SkeletonPlaceholder.Item style={styles.name} />
                            <SkeletonPlaceholder.Item style={styles.date} />
                        </SkeletonPlaceholder.Item>
                        <SkeletonPlaceholder.Item style={styles.status} />
                    </SkeletonPlaceholder.Item>

                    {/* Items Section */}
                    <SkeletonPlaceholder.Item style={styles.itemsSection}>
                        <SkeletonPlaceholder.Item style={styles.itemsList} />
                    </SkeletonPlaceholder.Item>

                    <View style={styles.divider} />

                    {/* Footer Section */}
                    <SkeletonPlaceholder.Item style={styles.footer}>
                        <SkeletonPlaceholder.Item>
                            <SkeletonPlaceholder.Item style={styles.totalLabel} />
                            <SkeletonPlaceholder.Item style={styles.totalAmount} />
                        </SkeletonPlaceholder.Item>
                        <SkeletonPlaceholder.Item style={styles.actions}>
                            <SkeletonPlaceholder.Item style={styles.button} />
                        </SkeletonPlaceholder.Item>
                    </SkeletonPlaceholder.Item>
                </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logo: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    headerInfo: {
        flex: 1,
        marginLeft: 12,
    },
    name: {
        width: 120,
        height: 18,
        borderRadius: 4,
        marginBottom: 6,
    },
    date: {
        width: 150,
        height: 12,
        borderRadius: 4,
    },
    status: {
        width: 80,
        height: 24,
        borderRadius: 12,
    },
    itemsSection: {
        marginTop: 12,
        paddingLeft: 56,
    },
    itemsList: {
        width: '90%',
        height: 14,
        borderRadius: 4,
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
        width: 60,
        height: 10,
        borderRadius: 4,
        marginBottom: 4,
    },
    totalAmount: {
        width: 80,
        height: 16,
        borderRadius: 4,
    },
    actions: {
        flexDirection: 'row',
    },
    button: {
        width: 80,
        height: 32,
        borderRadius: 8,
    },
});

export default OrderCardSkeleton;
