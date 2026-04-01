import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

const AppMapView = ({ style }) => {
    return (
        <View style={[style, styles.container]}>
            <Ionicons name="map-outline" size={48} color={theme.colors.gray[300]} />
            <Text style={styles.text}>Map is not available on web</Text>
            <Text style={styles.subtext}>Please use the form below to enter your address</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.gray[50],
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    text: {
        marginTop: 12,
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.gray[600],
    },
    subtext: {
        marginTop: 4,
        fontSize: 12,
        color: theme.colors.gray[400],
        textAlign: 'center',
    },
});

export default AppMapView;
