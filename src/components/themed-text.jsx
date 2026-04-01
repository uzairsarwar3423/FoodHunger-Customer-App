import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { useColorScheme } from '../hooks/use-color-scheme';

export function ThemedText({
    style,
    type = 'default',
    ...props
}) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const textStyles = [
        { color: isDark ? theme.colors.white : theme.colors.textPrimary },
        styles[type],
        style,
    ];

    return <Text style={textStyles} {...props} />;
}

const styles = StyleSheet.create({
    default: {
        fontSize: theme.typography.fontSize.md,
        lineHeight: theme.typography.fontSize.md * 1.5,
    },
    defaultSemiBold: {
        fontSize: theme.typography.fontSize.md,
        lineHeight: theme.typography.fontSize.md * 1.5,
        fontWeight: theme.typography.fontWeight.semibold,
    },
    title: {
        fontSize: theme.typography.fontSize['3xl'],
        fontWeight: theme.typography.fontWeight.bold,
        lineHeight: theme.typography.fontSize['3xl'] * 1.2,
    },
    subtitle: {
        fontSize: theme.typography.fontSize.xl,
        fontWeight: theme.typography.fontWeight.bold,
    },
    link: {
        color: theme.colors.primary[500],
        fontSize: theme.typography.fontSize.md,
    },
});
