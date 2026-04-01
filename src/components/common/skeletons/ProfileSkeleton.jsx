import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SkeletonPlaceholder } from './Skeleton';
import { theme } from '../../../theme';

const ProfileSkeleton = () => {
    return (
        <View style={styles.container}>
            <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                <SkeletonPlaceholder.Item>
                    {/* Profile Header */}
                    <SkeletonPlaceholder.Item style={styles.header}>
                        <SkeletonPlaceholder.Item style={styles.avatar} />
                        <SkeletonPlaceholder.Item style={styles.info}>
                            <SkeletonPlaceholder.Item style={styles.name} />
                            <SkeletonPlaceholder.Item style={styles.email} />
                        </SkeletonPlaceholder.Item>
                    </SkeletonPlaceholder.Item>

                    {/* Stats Section */}
                    <SkeletonPlaceholder.Item style={styles.statsRow}>
                        {[1, 2, 3].map((i) => (
                            <SkeletonPlaceholder.Item key={i} style={styles.statBox} />
                        ))}
                    </SkeletonPlaceholder.Item>

                    {/* Menu Items */}
                    <View style={styles.menuSection}>
                        {[1, 2, 3, 4, 5].map((i) => (
                            <SkeletonPlaceholder.Item key={i} style={styles.menuItem}>
                                <SkeletonPlaceholder.Item style={styles.menuIcon} />
                                <SkeletonPlaceholder.Item style={styles.menuText} />
                                <SkeletonPlaceholder.Item style={styles.menuArrow} />
                            </SkeletonPlaceholder.Item>
                        ))}
                    </View>
                </SkeletonPlaceholder.Item>
            </SkeletonPlaceholder>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: theme.colors.white,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    info: {
        marginLeft: 16,
    },
    name: {
        width: 150,
        height: 20,
        borderRadius: 4,
        marginBottom: 8,
    },
    email: {
        width: 200,
        height: 14,
        borderRadius: 4,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: theme.colors.white,
        marginTop: 1,
    },
    statBox: {
        width: '30%',
        height: 60,
        borderRadius: 12,
    },
    menuSection: {
        marginTop: 20,
        backgroundColor: theme.colors.white,
        paddingHorizontal: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    menuIcon: {
        width: 24,
        height: 24,
        borderRadius: 6,
    },
    menuText: {
        flex: 1,
        height: 16,
        borderRadius: 4,
        marginHorizontal: 16,
    },
    menuArrow: {
        width: 16,
        height: 16,
        borderRadius: 4,
    },
});

export default ProfileSkeleton;
