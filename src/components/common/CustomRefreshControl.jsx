import React, { useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withRepeat,
    withTiming,
    interpolate,
    Extrapolate,
    Easing,
} from 'react-native-reanimated';
import { theme } from '../../theme';

const CustomRefreshControl = ({ refreshing }) => {
    const progress = useSharedValue(0);

    useEffect(() => {
        if (refreshing) {
            progress.value = withRepeat(
                withTiming(1, { duration: 1000, easing: Easing.linear }),
                -1,
                false
            );
        } else {
            progress.value = withSpring(0);
        }
    }, [refreshing]);

    const rStyle = useAnimatedStyle(() => {
        const rotate = interpolate(progress.value, [0, 1], [0, 360]);
        const scale = interpolate(progress.value, [0, 0.1, 1], [0.5, 1, 1], Extrapolate.CLAMP);
        return {
            transform: [
                { rotate: `${rotate}deg` },
                { scale }
            ],
            opacity: refreshing ? 1 : 0,
        };
    });

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.refreshIcon, rStyle]}>
                <View style={[styles.dot, { backgroundColor: theme.colors.primary[500] }]} />
                <View style={[styles.dot, { backgroundColor: theme.colors.secondary?.[500] || '#3B82F6', top: 0, right: 0 }]} />
                <View style={[styles.dot, { backgroundColor: theme.colors.success || '#10B981', bottom: 0, left: 0 }]} />
                <View style={[styles.dot, { backgroundColor: theme.colors.warning || '#F59E0B', bottom: 0, right: 0 }]} />
            </Animated.View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 60,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        top: -60,
    },
    refreshIcon: {
        width: 30,
        height: 30,
        position: 'relative',
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        position: 'absolute',
    },
});

export default CustomRefreshControl;
