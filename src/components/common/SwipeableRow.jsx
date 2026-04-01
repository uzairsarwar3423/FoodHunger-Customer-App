import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
    runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

const SWIPE_THRESHOLD = -80;

const SwipeableRow = ({ children, onDelete, height = 100 }) => {
    const translateX = useSharedValue(0);
    const itemHeight = useSharedValue(height);
    const marginVertical = useSharedValue(0);
    const opacity = useSharedValue(1);

    const pan = Gesture.Pan()
        .onUpdate((event) => {
            if (event.translationX < 0) {
                translateX.value = event.translationX;
            }
        })
        .onEnd((event) => {
            if (event.translationX < SWIPE_THRESHOLD) {
                translateX.value = withTiming(-500);
                itemHeight.value = withTiming(0);
                marginVertical.value = withTiming(0);
                opacity.value = withTiming(0, undefined, (finished) => {
                    if (finished && onDelete) {
                        runOnJS(onDelete)();
                    }
                });
            } else {
                translateX.value = withSpring(0);
            }
        });

    const rStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const rIconContainerStyle = useAnimatedStyle(() => {
        const opacity = withTiming(translateX.value < SWIPE_THRESHOLD / 2 ? 1 : 0);
        return { opacity };
    });

    const rContainerStyle = useAnimatedStyle(() => ({
        height: itemHeight.value,
        marginVertical: marginVertical.value,
        opacity: opacity.value,
    }));

    return (
        <Animated.View style={[styles.container, rContainerStyle]}>
            <Animated.View style={[styles.iconContainer, rIconContainerStyle]}>
                <Ionicons name="trash-outline" size={30} color={theme.colors.white} />
            </Animated.View>
            <GestureDetector gesture={pan}>
                <Animated.View style={[styles.content, rStyle]}>
                    {children}
                </Animated.View>
            </GestureDetector>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        alignItems: 'center',
    },
    content: {
        width: '100%',
    },
    iconContainer: {
        position: 'absolute',
        right: '5%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.error || '#FF5252',
        width: 70,
        borderRadius: 12,
        marginVertical: 6,
    },
});

export default SwipeableRow;
