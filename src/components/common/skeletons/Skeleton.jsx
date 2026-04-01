import React, { useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withTiming,
    interpolateColor,
    Easing
} from 'react-native-reanimated';
import { theme } from '../../../theme';

const Skeleton = ({ width, height, borderRadius = 4, style, children, ...props }) => {
    const shimmer = useSharedValue(0);

    useEffect(() => {
        shimmer.value = withRepeat(
            withTiming(1, {
                duration: 1200,
                easing: Easing.bezier(0.4, 0, 0.6, 1)
            }),
            -1,
            true
        );
    }, [shimmer]);

    const animatedStyle = useAnimatedStyle(() => {
        const backgroundColor = interpolateColor(
            shimmer.value,
            [0, 1],
            [theme.colors.gray[100], theme.colors.gray[200]]
        );
        return { backgroundColor };
    });

    if (children) {
        return <View style={style} {...props}>{children}</View>;
    }

    return (
        <Animated.View
            style={[
                { width, height, borderRadius },
                animatedStyle,
                style
            ]}
            {...props}
        />
    );
};

// Compatibility with react-native-skeleton-placeholder API
const SkeletonPlaceholder = ({ children, backgroundColor, highlightColor }) => {
    return <View>{children}</View>;
};

SkeletonPlaceholder.Item = ({ children, ...props }) => {
    return <Skeleton {...props}>{children}</Skeleton>;
};

SkeletonPlaceholder.Item.displayName = 'SkeletonPlaceholder.Item';

export { SkeletonPlaceholder };
export default Skeleton;
