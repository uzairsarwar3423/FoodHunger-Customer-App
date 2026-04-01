import React, { useRef, useEffect } from 'react';
import { Animated, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { theme } from '../../theme';

const FavoriteButton = ({ isFavorite, onPress, size = 24, style }) => {
    const scale = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (isFavorite) {
            Animated.sequence([
                Animated.spring(scale, {
                    toValue: 1.3,
                    useNativeDriver: true,
                }),
                Animated.spring(scale, {
                    toValue: 1,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [isFavorite]);

    const handlePress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
    };

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={handlePress}
            style={[
                {
                    width: size + 16,
                    height: size + 16,
                    borderRadius: (size + 16) / 2,
                    backgroundColor: 'rgba(255,255,255,0.9)',
                    justifyContent: 'center',
                    alignItems: 'center',
                },
                style
            ]}
        >
            <Animated.View style={{ transform: [{ scale }] }}>
                <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={size}
                    color={isFavorite ? theme.colors.error : theme.colors.textPrimary}
                />
            </Animated.View>
        </TouchableOpacity>
    );
};

export default FavoriteButton;
