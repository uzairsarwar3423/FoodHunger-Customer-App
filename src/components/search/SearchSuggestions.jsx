import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

const SearchSuggestions = ({ suggestions, onSelect }) => {
    if (suggestions.length === 0) return null;

    return (
        <View style={styles.container}>
            <FlatList
                data={suggestions}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.item} onPress={() => onSelect(item)}>
                        <Ionicons name="search-outline" size={18} color={theme.colors.gray[400]} style={styles.icon} />
                        <Text style={styles.text}>{item}</Text>
                        <Ionicons name="arrow-forward" size={16} color={theme.colors.gray[300]} />
                    </TouchableOpacity>
                )}
                keyboardShouldPersistTaps="handled"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: theme.colors.white,
        zIndex: 100,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        maxHeight: 300,
    },
    item: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    icon: {
        marginRight: 12,
    },
    text: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.textPrimary,
    },
});

export default SearchSuggestions;
