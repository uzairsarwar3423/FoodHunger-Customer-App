import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from './BouncyButton';

const EmptyState = ({
    icon,
    title,
    subtitle,
    actionLabel,
    onAction,
    containerStyle
}) => {
    return (
        <View style={[styles.container, containerStyle]}>
            <View style={styles.iconCircle}>
                {Platform.OS === 'web' ? (
                    <Text style={{ fontSize: 40 }}>📄</Text>
                ) : (
                    <Ionicons name={icon || "document-text-outline"} size={48} color={theme.colors.gray[300]} />
                )}
            </View>
            <Text style={styles.title}>{title || "Nothing here yet"}</Text>
            <Text style={styles.subtitle}>
                {subtitle || "There's no data to display at the moment."}
            </Text>
            {actionLabel && onAction && (
                <View style={styles.buttonContainer}>
                    <BouncyButton style={styles.button} onPress={onAction}>
                        <Text style={styles.buttonText}>{actionLabel}</Text>
                    </BouncyButton>
                </View>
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
        backgroundColor: theme.colors.gray[50],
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
    subtitle: {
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

export default EmptyState;
