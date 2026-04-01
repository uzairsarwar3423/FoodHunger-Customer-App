import React, { useState } from 'react';
import {
    View,
    TextInput,
    Text,
    StyleSheet,
    TouchableOpacity
} from 'react-native';
import { theme } from '../../theme';

const Input = ({
    label,
    value,
    onChangeText,
    placeholder,
    error,
    secureTextEntry,
    leftIcon,
    rightIcon,
    onBlur,
    keyboardType = 'default',
    autoCapitalize = 'none',
    containerStyle,
    inputStyle
}) => {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={styles.label}>{label}</Text>}
            <View style={[
                styles.inputContainer,
                isFocused && styles.focusedInput,
                error && styles.errorInput,
                inputStyle
            ]}>
                {leftIcon && <View style={styles.icon}>{leftIcon}</View>}
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.colors.textTertiary}
                    secureTextEntry={secureTextEntry}
                    onFocus={() => setIsFocused(true)}
                    onBlur={(e) => {
                        setIsFocused(false);
                        onBlur && onBlur(e);
                    }}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                />
                {rightIcon && <View style={styles.icon}>{rightIcon}</View>}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.md,
        width: '100%',
    },
    label: {
        fontSize: theme.typography.fontSize.sm,
        color: theme.colors.textPrimary,
        marginBottom: theme.spacing.xs,
        fontWeight: theme.typography.fontWeight.medium,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        borderRadius: theme.spacing.borderRadius.md,
        backgroundColor: theme.colors.white,
        paddingHorizontal: theme.spacing.md,
        height: 50,
    },
    focusedInput: {
        borderColor: theme.colors.primary[500],
    },
    errorInput: {
        borderColor: theme.colors.error,
    },
    input: {
        flex: 1,
        height: '100%',
        color: theme.colors.textPrimary,
        fontSize: theme.typography.fontSize.md,
    },
    icon: {
        marginHorizontal: theme.spacing.xs,
    },
    errorText: {
        color: theme.colors.error,
        fontSize: theme.typography.fontSize.xs,
        marginTop: theme.spacing.xs,
    },
});

export default Input;
