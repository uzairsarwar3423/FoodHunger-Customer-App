import React from 'react';
import { TouchableOpacity, Animated, Platform } from 'react-native';
// import * as Haptics from 'expo-haptics'; // Moved to require

const BouncyButton = ({ children, onPress, style, activeOpacity = 0.7, haptic = true, ...props }) => {
    const scale = new Animated.Value(1);

    const handlePressIn = () => {
        Animated.spring(scale, {
            toValue: 0.95,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 20,
            bounciness: 10,
        }).start();
    };

    const handlePress = () => {
        if (haptic && Platform.OS !== 'web') {
            try {
                const Haptics = require('expo-haptics');
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            } catch (e) {
                console.warn('Haptics failed', e);
            }
        }
        if (onPress) {
            onPress();
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={activeOpacity}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handlePress}
            {...props}
        >
            <Animated.View style={[style, { transform: [{ scale }] }]}>
                {children}
            </Animated.View>
        </TouchableOpacity>
    );
};

export default BouncyButton;
