import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Dimensions,
    StatusBar,
    FlatList
} from 'react-native';
import { Image } from 'expo-image';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRestaurantDetail, fetchMenu } from '../../store/slices/menuSlice';
import { theme } from '../../theme';
import MenuItem from '../../components/restaurant/MenuItem';
import MenuItemModal from '../../components/restaurant/MenuItemModal';
import { Ionicons } from '@expo/vector-icons';
import BouncyButton from '../../components/common/BouncyButton';
import FavoriteButton from '../../components/common/FavoriteButton';
import MenuItemSkeleton from '../../components/common/skeletons/MenuItemSkeleton';
import { SkeletonPlaceholder } from '../../components/common/skeletons/Skeleton';
// import { SafeAreaView } from 'react-native-safe-area-context';

const HEADER_MAX_HEIGHT = 300;
const HEADER_MIN_HEIGHT = 100;
const SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

// Simple groupBy implementation
const groupBy = (array, key) => {
    return array.reduce((result, item) => {
        const groupKey = key.split('.').reduce((obj, k) => obj?.[k], item) || 'Other';
        (result[groupKey] = result[groupKey] || []).push(item);
        return result;
    }, {});
};

const RestaurantDetailScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const dispatch = useDispatch();
    const { id: restaurantId } = route.params;

    const { restaurant, menuItems, isLoading } = useSelector(state => state.menu);
    const { items: cartItems, subtotal: cartTotal } = useSelector(state => state.cart);
    const { favorites } = useSelector(state => state.favorite);

    const [activeCategory, setActiveCategory] = useState(null);
    const [selectedItem, setSelectedItem] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);

    const isFavorite = favorites.some(fav => fav.id === restaurantId);

    const scrollY = useRef(new Animated.Value(0)).current;
    const scrollViewRef = useRef(null);
    const categoryRefs = useRef({});

    useEffect(() => {
        dispatch(fetchRestaurantDetail(restaurantId));
        dispatch(fetchMenu(restaurantId));
    }, [restaurantId, dispatch]);

    // Group menu items by category
    const menuByCategory = React.useMemo(() => {
        return groupBy(menuItems, 'category.name');
    }, [menuItems]);

    useEffect(() => {
        const categories = Object.keys(menuByCategory);
        if (categories.length > 0 && !activeCategory) {
            setActiveCategory(categories[0]);
        }
    }, [menuByCategory, activeCategory]);

    const scrollToCategory = (categoryId) => {
        setActiveCategory(categoryId);
        const ref = categoryRefs.current[categoryId];
        if (ref) {
            ref.measureLayout(
                scrollViewRef.current.getInnerViewNode(),
                (x, y) => {
                    scrollViewRef.current.scrollTo({ y: y - 100, animated: true });
                }
            );
        }
    };

    const openCustomizationModal = (item) => {
        setSelectedItem(item);
        setModalVisible(true);
    };

    if (isLoading || !restaurant) {
        return (
            <View style={[styles.container, { paddingTop: 40 }]}>
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.headerSpacerSkeleton} />
                    <View style={styles.infoCard}>
                        <SkeletonPlaceholder backgroundColor={theme.colors.gray[100]} highlightColor={theme.colors.white}>
                            <View style={{ alignItems: 'center' }}>
                                <View style={styles.logoContainerSkeleton} />
                                <View style={{ width: 200, height: 28, borderRadius: 4, marginBottom: 12 }} />
                                <View style={{ width: 150, height: 16, borderRadius: 4, marginBottom: 16 }} />
                                <View style={{ flexDirection: 'row', gap: 12 }}>
                                    <View style={{ width: 80, height: 32, borderRadius: 16 }} />
                                    <View style={{ width: 80, height: 32, borderRadius: 16 }} />
                                </View>
                            </View>
                        </SkeletonPlaceholder>
                    </View>
                    <View style={{ marginTop: 24, paddingHorizontal: 16 }}>
                        {[1, 2, 3].map((i) => (
                            <MenuItemSkeleton key={i} />
                        ))}
                    </View>
                </ScrollView>
            </View>
        );
    }

    const headerHeight = scrollY.interpolate({
        inputRange: [0, SCROLL_DISTANCE],
        outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
        extrapolate: 'clamp',
    });

    const imageOpacity = scrollY.interpolate({
        inputRange: [0, SCROLL_DISTANCE / 2],
        outputRange: [1, 0],
        extrapolate: 'clamp',
    });

    const headerTitleOpacity = scrollY.interpolate({
        inputRange: [SCROLL_DISTANCE - 20, SCROLL_DISTANCE],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    const headerTranslateY = scrollY.interpolate({
        inputRange: [SCROLL_DISTANCE - 20, SCROLL_DISTANCE],
        outputRange: [10, 0],
        extrapolate: 'clamp',
    });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" translucent backgroundColor="transparent" />

            <Animated.ScrollView
                ref={scrollViewRef}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
            >
                {/* Header Section */}
                <View style={styles.headerSpacer} />

                {/* Restaurant Info Card */}
                <View style={styles.infoCard}>
                    <View style={styles.logoContainer}>
                        <Image
                            source={{ uri: restaurant.logoUrl || restaurant.image }}
                            style={styles.restaurantLogo}
                            contentFit="cover"
                            transition={500}
                        />
                    </View>

                    <Text style={styles.restaurantName}>{restaurant.name}</Text>

                    <View style={styles.metaRow}>
                        <View style={styles.ratingBox}>
                            <Ionicons name="star" size={16} color={theme.colors.primary[500]} />
                            <Text style={styles.ratingText}> {restaurant.rating}</Text>
                            <Text style={styles.reviewCount}>({restaurant.reviewCount || 0}+)</Text>
                        </View>
                        <Text style={styles.dot}>•</Text>
                        <Text style={styles.cuisines}>{restaurant.cuisine || 'Multi-cuisine'}</Text>
                    </View>

                    <View style={styles.deliveryInfo}>
                        <View style={styles.infoItem}>
                            <Ionicons name="time-outline" size={18} color={theme.colors.gray[500]} />
                            <Text style={styles.infoText}>{restaurant.deliveryTime || '30-40'} mins</Text>
                        </View>
                        <View style={styles.infoItem}>
                            <Ionicons name="bicycle-outline" size={18} color={theme.colors.gray[500]} />
                            <Text style={styles.infoText}>
                                {restaurant.deliveryFee === 0 ? 'Free' : `Rs. ${restaurant.deliveryFee}`}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Offers Section */}
                {(restaurant.offer || restaurant.discount) && (
                    <View style={styles.offersSection}>
                        <View style={styles.offerCard}>
                            <Ionicons name="gift-outline" size={20} color={theme.colors.primary[500]} />
                            <Text style={styles.offerText}>
                                {restaurant.offer || `${restaurant.discount}% OFF on all orders`}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Menu Section */}
                <View style={styles.menuContainer}>
                    {Object.entries(menuByCategory).map(([category, items]) => (
                        <View
                            key={category}
                            onLayout={(e) => { categoryRefs.current[category] = e.target; }}
                            style={styles.categorySection}
                        >
                            <Text style={styles.sectionHeader}>{category}</Text>
                            {items.map((item) => (
                                <MenuItem
                                    key={item.id}
                                    item={item}
                                    onPress={() => openCustomizationModal(item)}
                                    onAddPress={openCustomizationModal}
                                />
                            ))}
                        </View>
                    ))}
                </View>

                {/* Reviews Section Placeholder */}
                <View style={styles.reviewsSection}>
                    <View style={styles.reviewsHeader}>
                        <Text style={styles.reviewsTitle}>Reviews</Text>
                        <TouchableOpacity style={styles.viewAllBtn}>
                            <Text style={styles.viewAll}>View All</Text>
                            <Ionicons name="chevron-forward" size={16} color={theme.colors.primary[500]} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.ratingSummary}>
                        <View style={styles.largeRatingContainer}>
                            <Text style={styles.largeRating}>{restaurant.rating}</Text>
                            <Ionicons name="star" size={24} color={theme.colors.primary[500]} />
                        </View>
                        <View style={styles.ratingBars}>
                            {[5, 4, 3, 2, 1].map((star) => (
                                <View key={star} style={styles.ratingBarRow}>
                                    <Text style={styles.starLabel}>{star}</Text>
                                    <View style={styles.barBackground}>
                                        <View style={[styles.barFill, { width: `${star * 15 + 10}%` }]} />
                                    </View>
                                </View>
                            ))}
                        </View>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </Animated.ScrollView>

            {/* Floating Header */}
            <Animated.View style={[styles.floatingHeader, { height: headerHeight }]}>
                {restaurant.image && (
                    <Animated.Image
                        source={{ uri: restaurant.image }}
                        style={[styles.bannerImage, { opacity: imageOpacity }]}
                        contentFit="cover"
                        transition={1000}
                    />
                )}

                {/* Header Content when collapsed */}
                <Animated.View style={[
                    styles.collapsedHeaderContent,
                    {
                        opacity: headerTitleOpacity,
                        transform: [{ translateY: headerTranslateY }]
                    }
                ]}>
                    <Text style={styles.collapsedTitle} numberOfLines={1}>{restaurant.name}</Text>
                </Animated.View>

                <View style={styles.headerButtons}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.circleBtn}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                    </TouchableOpacity>
                    <FavoriteButton
                        isFavorite={isFavorite}
                        onPress={() => { /* Toggle favorite logic here */ }}
                    />
                </View>
            </Animated.View>

            {/* Sticky Category Tabs */}
            <View style={styles.stickyTabs}>
                <FlatList
                    horizontal
                    data={Object.keys(menuByCategory)}
                    keyExtractor={(item) => item}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsContainer}
                    renderItem={({ item: category }) => {
                        const isActive = activeCategory === category;
                        return (
                            <BouncyButton
                                style={[styles.tabItem, isActive && styles.activeTabItem]}
                                onPress={() => scrollToCategory(category)}
                            >
                                <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                                    {category}
                                </Text>
                            </BouncyButton>
                        );
                    }}
                />
            </View>

            {/* Floating Cart Button */}
            {cartItems.length > 0 && (
                <TouchableOpacity
                    style={styles.cartButton}
                    onPress={() => navigation.navigate('Cart')}
                >
                    <View style={styles.cartInfo}>
                        <View style={styles.cartCountContainer}>
                            <Text style={styles.cartCount}>{cartItems.length}</Text>
                        </View>
                        <View>
                            <Text style={styles.viewCartText}>View Cart</Text>
                            <Text style={styles.cartTotal}>Rs. {cartTotal}</Text>
                        </View>
                    </View>
                    <Ionicons name="arrow-forward" size={24} color={theme.colors.white} />
                </TouchableOpacity>
            )}

            <MenuItemModal
                visible={modalVisible}
                item={selectedItem}
                restaurant={restaurant}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerSpacer: {
        height: 250,
    },
    headerSpacerSkeleton: {
        height: 200,
        backgroundColor: theme.colors.gray[50],
    },
    floatingHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        overflow: 'hidden',
        zIndex: 10,
    },
    bannerImage: {
        width: '100%',
        height: '100%',
    },
    headerOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.2)',
    },
    headerButtons: {
        position: 'absolute',
        top: 40,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    circleBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnIcon: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.black,
    },
    infoCard: {
        backgroundColor: theme.colors.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        marginTop: -30,
        padding: 20,
        paddingTop: 40,
        alignItems: 'center',
    },
    logoContainer: {
        position: 'absolute',
        top: -40,
        backgroundColor: theme.colors.primary[100],
        borderRadius: 40,
        padding: 5,
        borderWidth: 2,
        borderColor: theme.colors.white,
        elevation: 10,
        shadowColor: theme.colors.primary[500],
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    logoContainerSkeleton: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.white,
        marginTop: -40,
        marginBottom: 16,
    },
    restaurantLogo: {
        width: 70,
        height: 70,
        borderRadius: 35,
    },
    restaurantName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    ratingBox: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    reviewCount: {
        fontSize: 14,
        color: theme.colors.gray[500],
        marginLeft: 4,
    },
    dot: {
        marginHorizontal: 8,
        color: theme.colors.gray[300],
    },
    cuisines: {
        fontSize: 14,
        color: theme.colors.gray[500],
    },
    collapsedHeaderContent: {
        position: 'absolute',
        bottom: 15,
        left: 60,
        right: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    collapsedTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    deliveryInfo: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 16,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[50],
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 25,
    },
    infoIcon: {
        fontSize: 14,
        marginRight: 6,
    },
    infoText: {
        fontSize: 14,
        fontWeight: '500',
        color: theme.colors.textPrimary,
    },
    minimumOrder: {
        fontSize: 12,
        color: theme.colors.gray[400],
    },
    offersSection: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    offerCard: {
        backgroundColor: '#FFF7ED',
        borderWidth: 1,
        borderColor: '#FDBA74',
        padding: 12,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
    },
    offerText: {
        color: '#EA580C',
        fontSize: 14,
        fontWeight: '600',
    },
    stickyTabs: {
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
        paddingVertical: 8,
    },
    tabsContainer: {
        paddingHorizontal: 16,
    },
    tabItem: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        marginRight: 10,
        borderRadius: 20,
        backgroundColor: theme.colors.gray[50],
    },
    activeTabItem: {
        backgroundColor: theme.colors.primary[500],
    },
    tabText: {
        fontSize: 14,
        color: theme.colors.gray[600],
        fontWeight: '500',
    },
    activeTabText: {
        color: theme.colors.white,
    },
    menuContainer: {
        backgroundColor: theme.colors.white,
    },
    categorySection: {
        paddingTop: 20,
    },
    sectionHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    reviewsSection: {
        padding: 20,
        backgroundColor: theme.colors.white,
    },
    reviewsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    reviewsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    viewAllBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    viewAll: {
        fontSize: 14,
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    ratingSummary: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    largeRatingContainer: {
        alignItems: 'center',
        marginRight: 30,
    },
    largeRating: {
        fontSize: 48,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    starIcon: {
        fontSize: 20,
    },
    ratingBars: {
        flex: 1,
    },
    ratingBarRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    starLabel: {
        width: 15,
        fontSize: 12,
        color: theme.colors.gray[500],
    },
    barBackground: {
        flex: 1,
        height: 6,
        backgroundColor: theme.colors.gray[100],
        borderRadius: 3,
        marginLeft: 8,
    },
    barFill: {
        height: '100%',
        backgroundColor: '#FACC15',
        borderRadius: 3,
    },
    cartButton: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: theme.colors.primary[500],
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    cartInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    cartCountContainer: {
        backgroundColor: 'rgba(255,255,255,0.3)',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    cartCount: {
        color: theme.colors.white,
        fontWeight: 'bold',
    },
    viewCartText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
    },
    cartTotal: {
        color: theme.colors.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    arrowIcon: {
        color: theme.colors.white,
        fontSize: 24,
        fontWeight: 'bold',
    },
});

export default RestaurantDetailScreen;
