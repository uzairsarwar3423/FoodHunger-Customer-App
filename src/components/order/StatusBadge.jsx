import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme } from '../../theme';

const statusConfig = {
    pending: { label: 'Pending', color: '#F97316', bg: '#FFF7ED' },
    confirmed: { label: 'Confirmed', color: '#3B82F6', bg: '#EFF6FF' },
    preparing: { label: 'Preparing', color: '#8B5CF6', bg: '#F5F3FF' },
    ready: { label: 'Ready', color: '#14B8A6', bg: '#F0FDFA' },
    picked_up: { label: 'Picked Up', color: '#6366F1', bg: '#EEF2FF' },
    delivering: { label: 'On the Way', color: '#22C55E', bg: '#F0FDF4' },
    delivered: { label: 'Delivered', color: '#16A34A', bg: '#F0FDF4' },
    cancelled: { label: 'Cancelled', color: '#EF4444', bg: '#FEF2F2' },
};

const StatusBadge = ({ status }) => {
    const config = statusConfig[status] || { label: status, color: theme.colors.gray[500], bg: theme.colors.gray[100] };

    return (
        <View style={[styles.badge, { backgroundColor: config.bg }]}>
            <View style={[styles.dot, { backgroundColor: config.color }]} />
            <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: 'flex-start',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 6,
    },
    text: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
});

export default StatusBadge;
