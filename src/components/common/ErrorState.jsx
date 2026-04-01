import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from './BouncyButton';

const ErrorState = ({
    title,
    message,
    onRetry,
    icon = 'alert-circle-outline'
}) => {
    return (
        <View style={styles.container}>
            <View style={styles.iconCircle}>
                <Ionicons name={icon} size={48} color={theme.colors.error} />
            </View>
            <Text style={styles.title}>{title || 'Something went wrong'}</Text>
            <Text style={styles.message}>
                {message || 'An unexpected error occurred. Please try again.'}
            </Text>
            {onRetry && (
                <BouncyButton style={styles.button} onPress={onRetry}>
                    <Text style={styles.buttonText}>Try Again</Text>
                </BouncyButton>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 8,
        textAlign: 'center',
    },
    message: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: 24,
    },
    button: {
        backgroundColor: theme.colors.primary[500],
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 12,
    },
    buttonText: {
        color: theme.colors.white,
        fontSize: 15,
        fontWeight: '700',
    },
});

export default ErrorState;
