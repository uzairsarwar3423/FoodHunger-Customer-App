import { useSelector, useDispatch } from 'react-redux';
import {
    fetchRestaurants,
    fetchPopularRestaurants,
    fetchCategories,
    loadMoreRestaurants,
    refreshRestaurants,
    filterByCategory,
    setFilters,
    clearError
} from '../store/slices/restaurantSlice';

/**
 * Custom hook for accessing restaurant state and actions
 */
export function useRestaurants() {
    const dispatch = useDispatch();
    const {
        restaurants,
        popularRestaurants,
        categories,
        selectedCategory,
        filters,
        pagination,
        isLoading,
        isPopularLoading,
        isCategoriesLoading,
        isLoadingMore,
        isRefreshing,
        error
    } = useSelector((state) => state.restaurant);

    return {
        // State
        restaurants,
        popularRestaurants,
        categories,
        selectedCategory,
        filters,
        hasMore: pagination.hasMore,
        currentPage: pagination.page,
        isLoading,
        isPopularLoading,
        isCategoriesLoading,
        isLoadingMore,
        isRefreshing,
        error,

        // Actions
        loadRestaurants: (params) => dispatch(fetchRestaurants(params)),
        loadPopularRestaurants: () => dispatch(fetchPopularRestaurants()),
        loadCategories: () => dispatch(fetchCategories()),
        loadMore: () => dispatch(loadMoreRestaurants()),
        refresh: () => dispatch(refreshRestaurants()),
        filterByCategory: (categoryId) => dispatch(filterByCategory(categoryId)),
        updateFilters: (newFilters) => dispatch(setFilters(newFilters)),
        clearRestaurantError: () => dispatch(clearError()),
    };
}
