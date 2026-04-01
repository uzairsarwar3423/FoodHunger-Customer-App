import React from 'react';
import { Platform, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { theme } from '../theme';

export function ExternalLink({ href, children, style }) {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            style={style}
            onPress={async () => {
                if (Platform.OS !== 'web') {
                    // Prevent the default behavior of linking to the default browser on native.
                    await WebBrowser.openBrowserAsync(href);
                } else {
                    window.open(href, '_blank');
                }
            }}>
            {typeof children === 'string' ? (
                <Text style={styles.linkText}>{children}</Text>
            ) : (
                children
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    linkText: {
        color: theme.colors.primary[500],
        fontSize: theme.typography.fontSize.md,
    },
});
