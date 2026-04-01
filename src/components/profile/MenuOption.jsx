import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';

const MenuOption = ({ icon, title, subtitle, badge, onPress, danger = false }) => {
    return (
        <BouncyButton
            style={styles.container}
            onPress={onPress}
            activeScale={0.98}
        >
            <View style={[styles.iconContainer, danger && styles.dangerIconContainer]}>
                <Ionicons
                    name={icon}
                    size={20}
                    color={danger ? theme.colors.error : theme.colors.primary[500]}
                />
            </View>

            <View style={styles.content}>
                <Text style={[styles.title, danger && styles.dangerText]}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>

            <View style={styles.rightSection}>
                {badge !== undefined && badge > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                )}
                <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={danger ? theme.colors.error : theme.colors.gray[400]}
                />
            </View>
        </BouncyButton>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: theme.colors.white,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    pressed: {
        backgroundColor: theme.colors.gray[50],
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
    },
    dangerIconContainer: {
        backgroundColor: '#FEE2E2', // Light red
    },
    iconText: {
        fontSize: 20,
    },
    content: {
        flex: 1,
        marginLeft: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    dangerText: {
        color: theme.colors.error,
    },
    subtitle: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    rightSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badge: {
        backgroundColor: theme.colors.primary[500],
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        marginRight: 8,
    },
    badgeText: {
        color: theme.colors.white,
        fontSize: 12,
        fontWeight: '700',
    },
});

export default MenuOption;
