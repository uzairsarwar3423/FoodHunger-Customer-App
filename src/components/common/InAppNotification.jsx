import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    TouchableOpacity,
    Platform,
    Dimensions,
    StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

const InAppNotification = ({ notification, onHide, onTap }) => {
    const [visible, setVisible] = useState(false);
    const translateY = useRef(new Animated.Value(-150)).current;

    useEffect(() => {
        if (notification) {
            show();
        }
    }, [notification]);

    const show = () => {
        setVisible(true);
        if (Platform.OS !== 'web') {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 8,
        }).start();

        // Auto-hide after 5 seconds
        setTimeout(() => {
            hide();
        }, 5000);
    };

    const hide = () => {
        Animated.timing(translateY, {
            toValue: -150,
            duration: 300,
            useNativeDriver: true,
        }).start(() => {
            setVisible(false);
            if (onHide) onHide();
        });
    };

    const handleTap = () => {
        if (onTap) onTap(notification);
        hide();
    };

    if (!visible || !notification) return null;

    const { title, body } = notification.request.content;

    return (
        <Animated.View
            style={[
                styles.container,
                { transform: [{ translateY }] }
            ]}
        >
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={handleTap}
                style={styles.content}
            >
                <View style={styles.iconContainer}>
                    <Text style={styles.appIcon}>🍔</Text>
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.title} numberOfLines={1}>{title}</Text>
                    <Text style={styles.body} numberOfLines={2}>{body}</Text>
                </View>
                <View style={styles.actionContainer}>
                    <Ionicons name="chevron-forward" size={18} color={theme.colors.gray[400]} />
                </View>
            </TouchableOpacity>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight || 10,
        left: 12,
        right: 12,
        zIndex: 9999,
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
        borderWidth: 1,
        borderColor: theme.colors.gray[50],
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    iconContainer: {
        width: 40,
        height: 40,
        backgroundColor: theme.colors.primary[50],
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    appIcon: {
        fontSize: 20,
    },
    textContainer: {
        flex: 1,
        marginLeft: 12,
        marginRight: 8,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.textPrimary,
        marginBottom: 2,
    },
    body: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        lineHeight: 16,
    },
    actionContainer: {
        paddingLeft: 4,
    },
});

export default InAppNotification;
