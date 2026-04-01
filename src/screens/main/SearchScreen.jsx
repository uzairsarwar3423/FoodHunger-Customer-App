import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    FlatList,
    ActivityIndicator,
    Keyboard,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { theme } from '../../theme';
import { useDebounce } from '../../hooks/useDebounce';
import {
    searchRestaurants,
    getSuggestions,
    fetchSearchHistory,
    addToRecentSearches,
    applyFilters as dispatchApplyFilters,
    resetFilters,
    clearResults,
    clearRecentSearches
} from '../../store/slices/searchSlice';
import RestaurantCard from '../../components/home/RestaurantCard';
import FilterModal from '../../components/search/FilterModal';
import SearchSuggestions from '../../components/search/SearchSuggestions';
import EmptyState from '../../components/common/EmptyState';
import BouncyButton from '../../components/common/BouncyButton';

const SearchScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const {
        results,
        suggestions,
        recentSearches,
        popularSearches,
        filters,
        isLoading
    } = useSelector((state) => state.search);

    const { isAuthenticated } = useSelector((state) => state.auth);

    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    const debouncedQuery = useDebounce(searchQuery, 500);

    // Initial load
    useEffect(() => {
        if (isAuthenticated) {
            dispatch(fetchSearchHistory());
        }
    }, [dispatch, isAuthenticated]);

    // Handle debounced search and suggestions
    useEffect(() => {
        if (debouncedQuery.length >= 2) {
            dispatch(getSuggestions(debouncedQuery));
            dispatch(searchRestaurants({ query: debouncedQuery, filters }));
            setHasSearched(true);
        } else if (debouncedQuery.length === 0) {
            setHasSearched(false);
            dispatch(clearResults());
        }
    }, [debouncedQuery, dispatch, filters]);

    const handleSearchSubmit = () => {
        if (searchQuery.trim()) {
            dispatch(addToRecentSearches(searchQuery));
            dispatch(searchRestaurants({ query: searchQuery, filters }));
            setHasSearched(true);
            Keyboard.dismiss();
        }
    };

    const handleSelectSuggestion = (suggestion) => {
        setSearchQuery(suggestion);
        dispatch(addToRecentSearches(suggestion));
    };

    const handleApplyFilters = (newFilters) => {
        dispatch(dispatchApplyFilters(newFilters));
        setShowFilters(false);
    };

    const handleResetFilters = () => {
        dispatch(resetFilters());
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
            </TouchableOpacity>
            <View style={styles.searchBarContainer}>
                <Ionicons name="search" size={20} color={theme.colors.gray[400]} style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search restaurants or dishes..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearchSubmit}
                    returnKeyType="search"
                    autoFocus
                />
                {searchQuery.length > 0 && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={20} color={theme.colors.gray[400]} />
                    </TouchableOpacity>
                )}
            </View>
            <BouncyButton
                style={[
                    styles.filterBtn,
                    Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : (v !== 'relevance' && v !== '' && v !== 0 && v !== 60 && v !== false)) && styles.filterBtnActive
                ]}
                onPress={() => setShowFilters(true)}
            >
                <Ionicons
                    name="options-outline"
                    size={24}
                    color={Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : (v !== 'relevance' && v !== '' && v !== 0 && v !== 60 && v !== false)) ? theme.colors.white : theme.colors.primary[500]}
                />
            </BouncyButton>
        </View>
    );

    const renderEmptyState = () => (
        <ScrollView style={styles.emptyStateContainer} keyboardShouldPersistTaps="handled">
            {recentSearches.length > 0 && (
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Searches</Text>
                        <TouchableOpacity onPress={() => dispatch(clearRecentSearches())}>
                            <Text style={styles.clearText}>Clear</Text>
                        </TouchableOpacity>
                    </View>
                    <View style={styles.historyList}>
                        {recentSearches.map((item, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.historyItem}
                                onPress={() => handleSelectSuggestion(item)}
                            >
                                <Ionicons name="time-outline" size={18} color={theme.colors.gray[400]} />
                                <Text style={styles.historyText}>{item}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Popular Searches</Text>
                <View style={styles.chipGroup}>
                    {popularSearches.map((term) => (
                        <TouchableOpacity
                            key={term}
                            style={styles.chip}
                            onPress={() => handleSelectSuggestion(term)}
                        >
                            <Text style={styles.chipText}>{term}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        </ScrollView>
    );

    const renderEmptyResults = () => (
        <EmptyState
            icon="search-outline"
            title="No restaurants found"
            subtitle="Try adjusting your filters or search query"
            actionLabel="Reset Filters"
            onAction={handleResetFilters}
        />
    );

    const renderItem = useCallback(({ item }) => (
        <RestaurantCard
            restaurant={item}
            variant="vertical"
            onPress={() => navigation.navigate('RestaurantDetail', { id: item.id })}
        />
    ), [navigation]);

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}

            <View style={styles.content}>
                {searchQuery.length >= 2 && !hasSearched && (
                    <SearchSuggestions
                        suggestions={suggestions}
                        onSelect={handleSelectSuggestion}
                    />
                )}

                {isLoading ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
                    </View>
                ) : hasSearched ? (
                    <FlatList
                        data={results}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        ListEmptyComponent={renderEmptyResults}
                        contentContainerStyle={styles.listContent}
                        initialNumToRender={10}
                        windowSize={5}
                    />
                ) : (
                    renderEmptyState()
                )}
            </View>

            <FilterModal
                visible={showFilters}
                onClose={() => setShowFilters(false)}
                filters={filters}
                onApply={handleApplyFilters}
                onReset={handleResetFilters}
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
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    backBtn: {
        marginRight: 12,
    },
    searchBarContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[100],
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.textPrimary,
        height: '100%',
    },
    filterBtn: {
        marginLeft: 12,
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    filterBtnActive: {
        backgroundColor: theme.colors.primary[500],
    },
    content: {
        flex: 1,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyStateContainer: {
        flex: 1,
        paddingVertical: 24,
    },
    section: {
        marginBottom: 32,
        paddingHorizontal: 16,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    clearText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    historyList: {
        gap: 16,
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    historyText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    chipGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.colors.gray[50],
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    chipText: {
        fontSize: 14,
        color: theme.colors.textPrimary,
    },
    listContent: {
        padding: 16,
        flexGrow: 1,
    },
});

export default SearchScreen;
