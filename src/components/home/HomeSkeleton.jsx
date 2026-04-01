import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SkeletonPlaceholder } from '../common/skeletons/Skeleton';
import { theme } from '../../theme';
import RestaurantCardSkeleton from '../common/skeletons/RestaurantCardSkeleton';

const { width } = Dimensions.get('window');

const HomeSkeleton = () => {
    return (
        <View style={[styles.container, { paddingTop: 40 }]}>
            <View style={styles.content}>
                {/* Header Skeleton */}
                <View style={styles.header}>
                    <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                        <SkeletonPlaceholder.Item style={styles.headerContent}>
                            <SkeletonPlaceholder.Item style={styles.locationContainer}>
                                <SkeletonPlaceholder.Item style={styles.circle} />
                                <SkeletonPlaceholder.Item style={styles.textLines}>
                                    <SkeletonPlaceholder.Item style={styles.lineSmall} />
                                    <SkeletonPlaceholder.Item style={styles.lineMedium} />
                                </SkeletonPlaceholder.Item>
                            </SkeletonPlaceholder.Item>
                            <SkeletonPlaceholder.Item style={styles.circle} />
                        </SkeletonPlaceholder.Item>
                    </SkeletonPlaceholder>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Search Bar Skeleton */}
                    <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                        <SkeletonPlaceholder.Item style={styles.searchBar} />
                    </SkeletonPlaceholder>

                    {/* Banner Skeleton */}
                    <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                        <SkeletonPlaceholder.Item style={styles.banner} />
                    </SkeletonPlaceholder>

                    {/* Categories Skeleton */}
                    <View style={styles.categoriesRow}>
                        {[1, 2, 3, 4, 5].map((item) => (
                            <View key={item} style={styles.categoryItem}>
                                <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                                    <SkeletonPlaceholder.Item style={{ alignItems: 'center' }}>
                                        <SkeletonPlaceholder.Item style={styles.categoryCircle} />
                                        <SkeletonPlaceholder.Item style={styles.categoryText} />
                                    </SkeletonPlaceholder.Item>
                                </SkeletonPlaceholder>
                            </View>
                        ))}
                    </View>

                    {/* Popular Section Header */}
                    <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                        <SkeletonPlaceholder.Item style={styles.sectionHeader} />
                    </SkeletonPlaceholder>

                    {/* Horizontal List */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                        {[1, 2].map((i) => (
                            <RestaurantCardSkeleton key={i} variant="horizontal" />
                        ))}
                    </ScrollView>

                    {/* All Restaurants Header */}
                    <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                        <SkeletonPlaceholder.Item style={styles.sectionHeader} />
                    </SkeletonPlaceholder>

                    {/* Vertical List */}
                    <View style={styles.verticalList}>
                        {[1, 2, 3].map((i) => (
                            <RestaurantCardSkeleton key={i} variant="vertical" />
                        ))}
                    </View>
                </ScrollView>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        flex: 1,
    },
    header: {
        padding: 16,
        paddingTop: 8,
        backgroundColor: theme.colors.white,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    circle: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    textLines: {
        marginLeft: 12,
    },
    lineSmall: {
        width: 60,
        height: 12,
        borderRadius: 4,
        marginBottom: 6,
    },
    lineMedium: {
        width: 120,
        height: 16,
        borderRadius: 4,
    },
    searchBar: {
        width: width - 32,
        height: 50,
        borderRadius: 12,
        marginHorizontal: 16,
        marginBottom: 20,
    },
    banner: {
        width: width - 32,
        height: 160,
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 20,
    },
    categoriesRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        marginBottom: 24,
    },
    categoryItem: {
        marginRight: 20,
    },
    categoryCircle: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginBottom: 8,
    },
    categoryText: {
        width: 40,
        height: 12,
        borderRadius: 4,
    },
    sectionHeader: {
        width: 150,
        height: 24,
        borderRadius: 4,
        marginHorizontal: 16,
        marginBottom: 16,
    },
    horizontalScroll: {
        paddingLeft: 16,
        marginBottom: 24,
    },
    verticalList: {
        paddingHorizontal: 16,
    },
});

export default HomeSkeleton;
