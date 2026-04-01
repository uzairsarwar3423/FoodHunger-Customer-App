import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';
import NetInfo from '@react-native-community/netinfo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../../theme';

const ConnectionStatusHandler = () => {
    const { connectionStatus } = useSelector((state) => state.socket);
    const { isAuthenticated } = useSelector((state) => state.auth);
    const insets = useSafeAreaInsets();

    const prevStatus = useRef(connectionStatus);
    const [isInternetReachable, setIsInternetReachable] = React.useState(true);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsInternetReachable(state.isInternetReachable !== false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        if (!isAuthenticated) return;

        // Transitions logic
        if (prevStatus.current !== connectionStatus) {
            switch (connectionStatus) {
                case 'reconnecting':
                    Toast.show({
                        type: 'info',
                        text1: 'Connecting...',
                        text2: 'Attempting to restore real-time updates.',
                        position: 'top',
                        topOffset: insets.top + 10,
                        visibilityTime: 3000,
                        autoHide: true,
                    });
                    break;
                case 'connected':
                    if (prevStatus.current === 'reconnecting' || prevStatus.current === 'error' || prevStatus.current === 'disconnected') {
                        Toast.show({
                            type: 'success',
                            text1: 'Back Online',
                            text2: 'Connection restored successfully.',
                            position: 'top',
                            topOffset: insets.top + 10,
                            visibilityTime: 3000,
                            autoHide: true,
                        });
                    }
                    break;
                case 'error':
                    if (isInternetReachable) {
                        Toast.show({
                            type: 'error',
                            text1: 'Connection Issue',
                            text2: 'Retrying to connect in background...',
                            position: 'top',
                            topOffset: insets.top + 10,
                            visibilityTime: 4000,
                            autoHide: true,
                        });
                    }
                    break;
            }
            prevStatus.current = connectionStatus;
        }
    }, [connectionStatus, isAuthenticated, insets.top, isInternetReachable]);

    // Secondary Effect: Handle absolute internet loss
    useEffect(() => {
        if (!isAuthenticated) return;

        if (!isInternetReachable) {
            Toast.show({
                type: 'error',
                text1: 'No Internet Connection',
                text2: 'Please check your network settings.',
                position: 'top',
                topOffset: insets.top + 10,
                autoHide: false, // Keep it visible until internet is back
            });
        } else if (prevStatus.current === 'connected') {
            // Hide any pending error toasts when internet is back if socket is already connected
            // Toast.hide() is handled implicitly by the 'connected' case showing a success toast
        }
    }, [isInternetReachable, isAuthenticated, insets.top]);

    if (!isAuthenticated) return null;

    // Subtle offline bar if no internet
    if (!isInternetReachable) {
        return (
            <View style={[styles.offlineBar, { top: insets.top }]}>
                <Text style={styles.offlineText}>Offline Mode</Text>
            </View>
        );
    }

    return null;
};

const styles = StyleSheet.create({
    offlineBar: {
        position: 'absolute',
        left: 0,
        right: 0,
        height: 24,
        backgroundColor: theme.colors.error,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10000,
        flexDirection: 'row',
    },
    offlineText: {
        color: 'white',
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
});

export default ConnectionStatusHandler;
