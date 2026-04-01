import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated } from 'react-native';

const LiveStatusBadge = ({ status, isLive }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (isLive) {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.2,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 800,
                        useNativeDriver: true,
                    }),
                ])
            ).start();
        } else {
            pulseAnim.setValue(1);
        }
    }, [isLive, pulseAnim]);

    const getStatusColor = () => {
        switch (status?.toLowerCase()) {
            case 'pending': return '#FF9800';
            case 'confirmed': return '#2196F3';
            case 'preparing': return '#9C27B0';
            case 'ready': return '#4CAF50';
            case 'picked_up': return '#FFC107';
            case 'delivered': return '#4CAF50';
            case 'cancelled': return '#F44336';
            default: return '#757575';
        }
    };

    return (
        <View style={styles.container}>
            <View style={[styles.badge, { backgroundColor: getStatusColor() }]}>
                {isLive && (
                    <Animated.View
                        style={[
                            styles.dot,
                            { transform: [{ scale: pulseAnim }] }
                        ]}
                    />
                )}
                <Text style={styles.text}>
                    {isLive ? 'LIVE: ' : ''}{status?.toUpperCase()}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'flex-start',
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'white',
        marginRight: 6,
    },
    text: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default LiveStatusBadge;
