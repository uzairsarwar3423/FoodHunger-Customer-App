import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';

const SearchBar = ({ onPress }) => {
    return (
        <BouncyButton onPress={onPress} style={styles.container}>
            <Ionicons name="search" size={20} color={theme.colors.gray[400]} style={styles.icon} />
            <Text style={styles.placeholder}>Search for restaurants or dishes...</Text>
        </BouncyButton>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[100],
        borderRadius: 12,
        padding: 12,
        marginHorizontal: 16,
        marginVertical: 12,
    },
    icon: {
        marginRight: 8,
    },
    placeholder: {
        fontSize: 14,
        color: theme.colors.gray[400],
        fontFamily: theme.typography.fontFamily.secondary,
    },
});

export default SearchBar;
