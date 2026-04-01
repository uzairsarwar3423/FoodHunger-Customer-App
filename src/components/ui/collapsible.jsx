import React, { useState } from 'react';
import {
    TouchableOpacity,
    View,
    Text,
    StyleSheet
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../theme';

export function Collapsible({ children, title }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.header}
                onPress={() => setIsOpen(!isOpen)}
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons
                    name={isOpen ? 'chevron-down' : 'chevron-right'}
                    size={24}
                    color={theme.colors.primary[500]}
                />
                <Text style={styles.title}>{title}</Text>
            </TouchableOpacity>
            {isOpen && <View style={styles.content}>{children}</View>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: theme.spacing.md,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: theme.spacing.md,
    },
    title: {
        fontSize: theme.typography.fontSize.md,
        fontWeight: theme.typography.fontWeight.semibold,
        color: theme.colors.textPrimary,
        marginLeft: theme.spacing.sm,
    },
    content: {
        paddingLeft: theme.spacing.xl,
        paddingBottom: theme.spacing.md,
    },
});
