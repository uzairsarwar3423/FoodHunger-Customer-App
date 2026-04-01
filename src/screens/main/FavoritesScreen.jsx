import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import { fetchFavorites, toggleFavorite } from '../../store/slices/favoriteSlice';
import EmptyState from '../../components/common/EmptyState';

const FavoritesScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { favorites, isLoading } = useSelector(state => state.favorite);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        dispatch(fetchFavorites());
    }, [dispatch]);

    const onRefresh = async () => {
        setRefreshing(true);
        await dispatch(fetchFavorites());
        setRefreshing(false);
    };

    const handleRemoveFavorite = (id) => {
        dispatch(toggleFavorite(id));
    };

    const renderFavoriteItem = useCallback(({ item }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('RestaurantDetail', { restaurantId: item.id })}
        >
            <Image
                source={{ uri: item.imageUrl || 'https://placehold.co/300' }}
                style={styles.image}
                contentFit="cover"
                transition={500}
            />
            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={styles.name}>{item.name}</Text>
                    <TouchableOpacity onPress={() => handleRemoveFavorite(item.id)}>
                        <Ionicons name="heart" size={24} color={theme.colors.error} />
                    </TouchableOpacity>
                </View>
                <Text style={styles.cuisine}>{item.cuisineType?.join(', ')}</Text>
                <View style={styles.cardFooter}>
                    <View style={styles.ratingContainer}>
                        <Ionicons name="star" size={14} color="#FFD700" />
                        <Text style={styles.ratingText}>{item.rating || '4.5'}</Text>
                        <Text style={styles.reviewsText}>({item.numReviews || '100+'})</Text>
                    </View>
                    <View style={styles.deliveryInfo}>
                        <Ionicons name="time-outline" size={14} color={theme.colors.gray[500]} />
                        <Text style={styles.deliveryText}>{item.deliveryTime || '25-35'} min</Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    ), [navigation]);

    const renderEmptyState = () => (
        <EmptyState
            icon="heart-dislike-outline"
            title="No Favorites Yet"
            subtitle="Explore restaurants and save your favorites here for quick access."
            actionLabel="Explore Restaurants"
            onAction={() => navigation.navigate('Home')}
        />
    );

    if (isLoading && !refreshing && favorites.length === 0) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary[500]} />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Favorites</Text>
                <View style={{ width: 32 }} />
            </View>

            <FlatList
                data={favorites}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderFavoriteItem}
                ListHeaderComponent={<View style={{ height: 16 }} />}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary[500]}
                        colors={[theme.colors.primary[500]]}
                    />
                }
                initialNumToRender={10}
                windowSize={5}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 32,
        flexGrow: 1,
    },
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    image: {
        width: '100%',
        height: 160,
    },
    cardContent: {
        padding: 12,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    cuisine: {
        fontSize: 13,
        color: theme.colors.textSecondary,
        marginBottom: 8,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    ratingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    ratingText: {
        fontSize: 13,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginLeft: 4,
    },
    reviewsText: {
        fontSize: 12,
        color: theme.colors.gray[500],
        marginLeft: 2,
    },
    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    deliveryText: {
        fontSize: 13,
        color: theme.colors.gray[500],
        marginLeft: 4,
    },
});

export default FavoritesScreen;
