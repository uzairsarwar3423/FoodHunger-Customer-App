import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { theme } from '../../theme';

const FilterModal = ({ visible, onClose, filters, onApply, onReset }) => {
    const [localFilters, setLocalFilters] = useState(filters);

    const SORT_OPTIONS = [
        { label: 'Relevance', value: 'relevance' },
        { label: 'Top Rated', value: 'rating' },
        { label: 'Nearest', value: 'distance' },
        { label: 'Fastest Delivery', value: 'delivery_time' },
    ];

    const PRICE_OPTIONS = [
        { label: '$ - Budget', value: '$' },
        { label: '$$ - Moderate', value: '$$' },
        { label: '$$$ - Expensive', value: '$$$' },
    ];

    const CUISINES = ['Burgers', 'Pizza', 'Sushi', 'Italian', 'Chinese', 'Indian', 'Healthy', 'Pakistan'];

    const togglePrice = (price) => {
        const newPrice = localFilters.priceRange.includes(price)
            ? localFilters.priceRange.filter(p => p !== price)
            : [...localFilters.priceRange, price];
        setLocalFilters({ ...localFilters, priceRange: newPrice });
    };

    const toggleCuisine = (cuisine) => {
        const newCuisines = localFilters.cuisines?.includes(cuisine)
            ? localFilters.cuisines.filter(c => c !== cuisine)
            : [...(localFilters.cuisines || []), cuisine];
        setLocalFilters({ ...localFilters, cuisines: newCuisines });
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close" size={24} color={theme.colors.textPrimary} />
                    </TouchableOpacity>
                    <Text style={styles.title}>Filters</Text>
                    <TouchableOpacity onPress={() => {
                        const reset = {
                            sortBy: 'relevance',
                            priceRange: [],
                            cuisines: [],
                            minRating: 0,
                            maxDeliveryTime: 60,
                            freeDeliveryOnly: false
                        };
                        setLocalFilters(reset);
                        onReset();
                    }}>
                        <Text style={styles.resetText}>Reset</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                    {/* Sort By */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Sort By</Text>
                        {SORT_OPTIONS.map((option) => (
                            <TouchableOpacity
                                key={option.value}
                                style={styles.radioOption}
                                onPress={() => setLocalFilters({ ...localFilters, sortBy: option.value })}
                            >
                                <Text style={[
                                    styles.optionText,
                                    localFilters.sortBy === option.value && styles.selectedOptionText
                                ]}>
                                    {option.label}
                                </Text>
                                <View style={styles.radioButton}>
                                    {localFilters.sortBy === option.value && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Price Range */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Price Range</Text>
                        <View style={styles.chipGroup}>
                            {PRICE_OPTIONS.map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[
                                        styles.chip,
                                        localFilters.priceRange.includes(option.value) && styles.selectedChip
                                    ]}
                                    onPress={() => togglePrice(option.value)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        localFilters.priceRange.includes(option.value) && styles.selectedChipText
                                    ]}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Cuisines */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Cuisines</Text>
                        <View style={styles.chipGroup}>
                            {CUISINES.map((cuisine) => (
                                <TouchableOpacity
                                    key={cuisine}
                                    style={[
                                        styles.chip,
                                        localFilters.cuisines?.includes(cuisine) && styles.selectedChip
                                    ]}
                                    onPress={() => toggleCuisine(cuisine)}
                                >
                                    <Text style={[
                                        styles.chipText,
                                        localFilters.cuisines?.includes(cuisine) && styles.selectedChipText
                                    ]}>
                                        {cuisine}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Minimum Rating */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Minimum Rating</Text>
                        <View style={styles.starGroup}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <TouchableOpacity
                                    key={star}
                                    onPress={() => setLocalFilters({ ...localFilters, minRating: star })}
                                >
                                    <Ionicons
                                        name={star <= localFilters.minRating ? "star" : "star-outline"}
                                        size={32}
                                        color={star <= localFilters.minRating ? theme.colors.warning : theme.colors.gray[300]}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Max Delivery Time */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Max Delivery Time</Text>
                            <Text style={styles.valueLabel}>{localFilters.maxDeliveryTime || 60} min</Text>
                        </View>
                        <Slider
                            style={styles.slider}
                            minimumValue={15}
                            maximumValue={90}
                            step={15}
                            value={localFilters.maxDeliveryTime || 60}
                            onValueChange={(val) => setLocalFilters({ ...localFilters, maxDeliveryTime: val })}
                            minimumTrackTintColor={theme.colors.primary[500]}
                            maximumTrackTintColor={theme.colors.gray[200]}
                        />
                    </View>

                    {/* Free Delivery */}
                    <View style={styles.sectionRow}>
                        <Text style={styles.sectionTitle}>Free Delivery Only</Text>
                        <Switch
                            value={localFilters.freeDeliveryOnly || false}
                            onValueChange={(val) => setLocalFilters({ ...localFilters, freeDeliveryOnly: val })}
                            trackColor={{ false: theme.colors.gray[200], true: theme.colors.primary[500] }}
                        />
                    </View>
                </ScrollView>

                <View style={styles.footer}>
                    <TouchableOpacity style={styles.applyBtn} onPress={() => onApply(localFilters)}>
                        <Text style={styles.applyBtnText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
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
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
    },
    resetText: {
        fontSize: 16,
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    scrollContent: {
        padding: 16,
    },
    section: {
        marginBottom: 24,
    },
    sectionRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginBottom: 12,
    },
    valueLabel: {
        fontSize: 14,
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    radioOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
    },
    optionText: {
        fontSize: 16,
        color: theme.colors.textSecondary,
    },
    selectedOptionText: {
        color: theme.colors.textPrimary,
        fontWeight: '600',
    },
    radioButton: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        borderColor: theme.colors.gray[300],
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: theme.colors.primary[500],
    },
    chipGroup: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: theme.colors.gray[50],
        marginRight: 8,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    selectedChip: {
        backgroundColor: theme.colors.primary[50],
        borderColor: theme.colors.primary[500],
    },
    chipText: {
        fontSize: 14,
        color: theme.colors.textSecondary,
    },
    selectedChipText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    starGroup: {
        flexDirection: 'row',
        gap: 12,
    },
    slider: {
        width: '100%',
        height: 40,
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    applyBtn: {
        backgroundColor: theme.colors.primary[500],
        borderRadius: 12,
        height: 52,
        justifyContent: 'center',
        alignItems: 'center',
    },
    applyBtnText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default FilterModal;
