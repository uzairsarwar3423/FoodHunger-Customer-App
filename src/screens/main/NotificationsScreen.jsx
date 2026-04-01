import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import { fetchNotifications, markAsRead, markAllAsRead, deleteNotification } from '../../store/slices/notificationSlice';
import { formatDistanceToNow } from 'date-fns';
import EmptyState from '../../components/common/EmptyState';
import SwipeableRow from '../../components/common/SwipeableRow';

const NotificationsScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { notifications, isLoading, unreadCount } = useSelector(state => state.notification);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        dispatch(fetchNotifications());
    }, [dispatch]);

    const onRefresh = async () => {
        setRefreshing(true);
        await dispatch(fetchNotifications());
        setRefreshing(false);
    };

    const handleMarkAllRead = () => {
        if (unreadCount === 0) return;
        Alert.alert(
            'Mark all as read',
            'Do you want to mark all notifications as read?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Yes', onPress: () => dispatch(markAllAsRead()) }
            ]
        );
    };

    const handleNotificationPress = useCallback((notification) => {
        if (!notification.isRead) {
            dispatch(markAsRead(notification.id));
        }

        if (notification.type === 'order' && notification.orderId) {
            navigation.navigate('OrderDetail', { orderId: notification.orderId });
        }
    }, [dispatch, navigation]);

    const handleDelete = (id) => {
        dispatch(deleteNotification(id));
    };

    const renderNotificationItem = useCallback(({ item }) => (
        <SwipeableRow onDelete={() => handleDelete(item.id)} height={80}>
            <TouchableOpacity
                style={[styles.notificationItem, !item.isRead && styles.unreadItem]}
                onPress={() => handleNotificationPress(item)}
            >
                <View style={[styles.iconContainer, { backgroundColor: getIconBgColor(item.type) }]}>
                    <Ionicons
                        name={getIconName(item.type)}
                        size={24}
                        color={getIconColor(item.type)}
                    />
                </View>
                <View style={styles.content}>
                    <View style={styles.itemHeader}>
                        <Text style={[styles.title, !item.isRead && styles.unreadText]} numberOfLines={1}>{item.title}</Text>
                        <Text style={styles.time}>
                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </Text>
                    </View>
                    <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
                </View>
                {!item.isRead && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        </SwipeableRow>
    ), [handleDelete, handleNotificationPress]);

    const getIconName = (type) => {
        switch (type) {
            case 'order': return 'cart-outline';
            case 'promo': return 'pricetag-outline';
            case 'system': return 'information-circle-outline';
            default: return 'notifications-outline';
        }
    };

    const getIconColor = (type) => {
        switch (type) {
            case 'order': return theme.colors.primary[500];
            case 'promo': return theme.colors.success;
            case 'system': return theme.colors.secondary[500];
            default: return theme.colors.gray[500];
        }
    };

    const getIconBgColor = (type) => {
        switch (type) {
            case 'order': return '#FEF2F2';
            case 'promo': return '#F0FDF4';
            case 'system': return '#EFF6FF';
            default: return theme.colors.gray[100];
        }
    };

    const renderEmptyState = () => (
        <EmptyState
            icon="notifications-off-outline"
            title="No Notifications"
            subtitle="You'll see updates about your orders and special offers here."
        />
    );

    if (isLoading && notifications.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Notifications</Text>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary[500]} />
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifications</Text>
                <TouchableOpacity onPress={handleMarkAllRead} disabled={unreadCount === 0}>
                    <Text style={[styles.markReadText, unreadCount === 0 && styles.disabledText]}>
                        Mark all read
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={notifications}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderNotificationItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary[500]}
                        colors={[theme.colors.primary[500]]}
                    />
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    markReadText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.primary[500],
    },
    disabledText: {
        color: theme.colors.gray[300],
    },
    listContent: {
        paddingVertical: 8,
        flexGrow: 1,
    },
    notificationItem: {
        flexDirection: 'row',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
        alignItems: 'center',
        backgroundColor: theme.colors.white,
    },
    unreadItem: {
        backgroundColor: '#F9FAFB',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    content: {
        flex: 1,
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    title: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        flex: 1,
        marginRight: 8,
    },
    unreadText: {
        fontWeight: '800',
    },
    time: {
        fontSize: 12,
        color: theme.colors.gray[400],
    },
    message: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        lineHeight: 18,
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: theme.colors.primary[500],
        marginLeft: 8,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default NotificationsScreen;
