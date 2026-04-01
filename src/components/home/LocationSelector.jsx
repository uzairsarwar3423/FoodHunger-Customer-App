import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';


const LocationSelector = ({ selectedAddress, onPress }) => {
    return (
        <BouncyButton onPress={onPress} style={styles.container} haptic={false}>
            <View style={styles.iconContainer}>
                <Ionicons name="location" size={24} color={theme.colors.primary[500]} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.label}>Delivering to</Text>
                <Text style={styles.address} numberOfLines={1}>
                    {selectedAddress?.label || 'Home - Street 5, Gulberg'}
                </Text>
            </View>
            <Ionicons name="chevron-down" size={16} color={theme.colors.gray[600]} />
        </BouncyButton>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        marginRight: 8,
    },
    icon: {
        width: 24,
        height: 24,
        resizeMode: 'contain',
        tintColor: theme.colors.primary[500],
    },
    textContainer: {
        flex: 1,
        marginRight: 4,
    },
    label: {
        fontSize: 10,
        color: theme.colors.gray[500],
        fontFamily: theme.typography.fontFamily.secondary,
    },
    address: {
        fontSize: 14,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.textPrimary,
        fontFamily: theme.typography.fontFamily.secondary,
    },
});

export default LocationSelector;
