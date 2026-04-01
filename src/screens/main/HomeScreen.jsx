import React, { useEffect, useCallback } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    Platform,
    StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { theme } from '../../theme';
import { useRestaurants } from '../../hooks/useRestaurants';
import LocationSelector from '../../components/home/LocationSelector';
import SearchBar from '../../components/home/SearchBar';
import PromoBanner from '../../components/home/PromoBanner';
import CategoryScroll from '../../components/home/CategoryScroll';
import RestaurantCard from '../../components/home/RestaurantCard';
import SectionHeader from '../../components/home/SectionHeader';
import HomeSkeleton from '../../components/home/HomeSkeleton';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

// Import Hero Images
const HeroImg1 = require('../../../assets/images/hero-img-1.webp');
const HeroImg2 = require('../../../assets/images/hero-img-2.webp');
const HeroImg3 = require('../../../assets/images/hero-img3.webp');

const BANNERS = [
    { id: '1', image: HeroImg1 },
    { id: '2', image: HeroImg2 },
    { id: '3', image: HeroImg3 },
];

const HomeScreen = ({ navigation = {} }) => {
    const {
        restaurants,
        popularRestaurants,
        categories,
        selectedCategory,
        isLoading,
        isLoadingMore,
        isRefreshing,
        hasMore,
        error,
        loadRestaurants,
        loadPopularRestaurants,
        loadCategories,
        loadMore,
        refresh,
        filterByCategory: dispatchFilterByCategory,
        clearRestaurantError
    } = useRestaurants();

    const { currentLocation } = useSelector(state => state.location);

    const loadInitialData = useCallback(async () => {
        await Promise.all([
            loadCategories(),
            loadPopularRestaurants(),
            loadRestaurants({
                page: 1,
                limit: 20,
                latitude: currentLocation.latitude,
                longitude: currentLocation.longitude,
                category: selectedCategory
            })
        ]);
    }, [loadCategories, loadPopularRestaurants, loadRestaurants, currentLocation.latitude, currentLocation.longitude, selectedCategory]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const handleRefresh = async () => {
        await refresh();
    };

    const handleLoadMore = () => {
        if (!isLoadingMore && hasMore) {
            loadMore();
        }
    };

    const handleCategoryPress = (categoryId) => {
        dispatchFilterByCategory(categoryId);
        loadRestaurants({
            page: 1,
            limit: 20,
            latitude: currentLocation.latitude,
            longitude: currentLocation.longitude,
            category: categoryId
        });
    };

    const renderHeader = () => (
        <View>
            <SearchBar onPress={() => navigation?.navigate('Search')} />
            <PromoBanner banners={BANNERS} />
            <CategoryScroll
                categories={categories}
                selectedCategoryId={selectedCategory}
                onSelectCategory={handleCategoryPress}
            />
            {popularRestaurants.length > 0 && (
                <>
                    <SectionHeader
                        title="Popular Near You"
                        onSeeAll={() => { }}
                    />
                    <FlatList
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        data={popularRestaurants}
                        keyExtractor={(item) => `popular-${item.id}`}
                        contentContainerStyle={styles.horizontalList}
                        initialNumToRender={5}
                        windowSize={5}
                        renderItem={({ item }) => (
                            <RestaurantCard
                                restaurant={item}
                                onPress={() => navigation?.navigate('RestaurantDetail', { id: item.id })}
                            />
                        )}
                    />
                </>
            )}
            <SectionHeader title="All Restaurants" />
        </View>
    );

    const renderFooter = () => (
        isLoadingMore ? (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            </View>
        ) : null
    );

    const renderEmptyState = () => (
        <EmptyState
            icon="restaurant-outline"
            title="No restaurants found"
            subtitle="Try adjusting your filters or category selection."
            actionLabel="View All"
            onAction={() => handleCategoryPress(null)}
        />
    );

    const renderItem = useCallback(({ item }) => (
        <RestaurantCard
            restaurant={item}
            variant="vertical"
            onPress={() => navigation?.navigate('RestaurantDetail', { id: item.id })}
        />
    ), [navigation]);

    if (isLoading && restaurants.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <HomeSkeleton />
            </SafeAreaView>
        );
    }

    if (error && restaurants.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <ErrorState
                    title="Oops! Loading Failed"
                    message={error}
                    onRetry={() => {
                        clearRestaurantError();
                        loadInitialData();
                    }}
                />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.header}>
                <LocationSelector
                    onPress={() => navigation?.navigate('Addresses')}
                    address={currentLocation.address}
                />
                <TouchableOpacity style={styles.notificationBtn}>
                    <Ionicons name="notifications-outline" size={24} color={theme.colors.textPrimary} />
                    <View style={styles.badge} />
                </TouchableOpacity>
            </View>

            <FlatList
                data={restaurants}
                keyExtractor={(item) => `all-${item.id}`}
                renderItem={renderItem}
                ListHeaderComponent={renderHeader}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmptyState}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={handleRefresh}
                        tintColor={theme.colors.primary[500]}
                        colors={[theme.colors.primary[500]]}
                        progressViewOffset={Platform.OS === 'ios' ? 0 : 20}
                    />
                }
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={11}
                removeClippedSubviews={true}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    header: {
        height: 60,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        backgroundColor: theme.colors.white,
        zIndex: 10,
    },
    notificationBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.gray[50],
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 12,
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 10,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
        borderWidth: 2,
        borderColor: theme.colors.white,
    },
    scrollContent: {
        paddingBottom: 24,
        paddingHorizontal: 16,
    },
    horizontalList: {
        paddingHorizontal: 16,
        paddingBottom: 8,
    },
    loaderContainer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
});

export default HomeScreen;
