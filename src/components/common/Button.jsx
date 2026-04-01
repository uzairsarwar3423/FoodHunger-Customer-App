import React from 'react';
import {
    TouchableOpacity,
    Text,
    ActivityIndicator,
    StyleSheet,
    View
} from 'react-native';
import { theme } from '../../theme';

const Button = ({
    title,
    onPress,
    variant = 'primary',
    size = 'medium',
    loading = false,
    disabled = false,
    icon,
    style,
    textStyle
}) => {
    const isPrimary = variant === 'primary';
    const isSecondary = variant === 'secondary';
    const isOutline = variant === 'outline';
    const isText = variant === 'text';

    const containerStyles = [
        styles.button,
        styles[`${size}Button`],
        isPrimary && styles.primaryButton,
        isSecondary && styles.secondaryButton,
        isOutline && styles.outlineButton,
        isText && styles.textButton,
        disabled && styles.disabledButton,
        style
    ];

    const labelStyles = [
        styles.text,
        styles[`${size}Text`],
        isPrimary && styles.primaryText,
        isSecondary && styles.secondaryText,
        isOutline && styles.outlineText,
        isText && styles.textText,
        disabled && styles.disabledText,
        textStyle
    ];

    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            style={containerStyles}
            activeOpacity={0.7}
        >
            {loading ? (
                <ActivityIndicator color={isPrimary || isSecondary ? theme.colors.white : theme.colors.primary[500]} />
            ) : (
                <View style={styles.content}>
                    {icon && <View style={styles.iconContainer}>{icon}</View>}
                    <Text style={labelStyles}>{title}</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: theme.spacing.borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        marginRight: theme.spacing.sm,
    },
    // Sizes
    smallButton: {
        paddingVertical: theme.spacing.xs,
        paddingHorizontal: theme.spacing.md,
    },
    mediumButton: {
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
    },
    largeButton: {
        paddingVertical: theme.spacing.lg,
        paddingHorizontal: theme.spacing['2xl'],
    },
    // Variants
    primaryButton: {
        backgroundColor: theme.colors.primary[500],
    },
    secondaryButton: {
        backgroundColor: theme.colors.gray[800],
    },
    outlineButton: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.colors.primary[500],
    },
    textButton: {
        backgroundColor: 'transparent',
    },
    disabledButton: {
        backgroundColor: theme.colors.gray[200],
        borderColor: theme.colors.gray[200],
    },
    // Text Styles
    text: {
        fontWeight: theme.typography.fontWeight.semibold,
        textAlign: 'center',
    },
    smallText: {
        fontSize: theme.typography.fontSize.xs,
    },
    mediumText: {
        fontSize: theme.typography.fontSize.md,
    },
    largeText: {
        fontSize: theme.typography.fontSize.lg,
    },
    primaryText: {
        color: theme.colors.white,
    },
    secondaryText: {
        color: theme.colors.white,
    },
    outlineText: {
        color: theme.colors.primary[500],
    },
    textText: {
        color: theme.colors.primary[500],
    },
    disabledText: {
        color: theme.colors.gray[400],
    },
});

export default Button;
