import React from 'react';
import { View } from 'react-native';
import { theme } from '../theme';
import { useColorScheme } from '../hooks/use-color-scheme';

export function ThemedView({ style, ...props }) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';

    const viewStyle = {
        backgroundColor: isDark ? theme.colors.black : theme.colors.background,
    };

    return <View style={[viewStyle, style]} {...props} />;
}
