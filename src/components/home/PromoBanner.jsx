import React, { useState, useEffect, useRef } from 'react';
import { View, FlatList, Dimensions, StyleSheet, Animated } from 'react-native';
import { Image } from 'expo-image';
import { theme } from '../../theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_WIDTH = SCREEN_WIDTH - 32;

const PromoBanner = ({ banners = [] }) => {
    const scrollX = useRef(new Animated.Value(0)).current;
    const flatListRef = useRef(null);

    // Mock data if banners is empty
    const data = banners.length > 0 ? banners : [
        { id: '1', image: 'https://placehold.co/800x400/F97316/FFFFFF?text=50%+OFF' },
        { id: '2', image: 'https://placehold.co/800x400/22C55E/FFFFFF?text=Free+Delivery' },
        { id: '3', image: 'https://placehold.co/800x400/3B82F6/FFFFFF?text=New+Year+Deal' },
    ];

    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            const nextIndex = (activeIndex + 1) % data.length;
            flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
            setActiveIndex(nextIndex);
        }, 5000);

        return () => clearInterval(interval);
    }, [activeIndex, data.length]);

    return (
        <View style={styles.container}>
            <Animated.FlatList
                ref={flatListRef}
                data={data}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
                keyExtractor={(item) => item.id}
                getItemLayout={(data, index) => ({
                    length: BANNER_WIDTH,
                    offset: BANNER_WIDTH * index,
                    index,
                })}
                onScrollToIndexFailed={(info) => {
                    const wait = new Promise(resolve => setTimeout(resolve, 500));
                    wait.then(() => {
                        flatListRef.current?.scrollToIndex({ index: info.index, animated: true });
                    });
                }}
                onMomentumScrollEnd={(event) => {
                    const index = Math.round(event.nativeEvent.contentOffset.x / BANNER_WIDTH);
                    setActiveIndex(index);
                }}
                renderItem={({ item }) => (
                    <View style={styles.slide}>
                        <Image
                            source={typeof item.image === 'string' ? { uri: item.image } : item.image}
                            style={styles.image}
                            contentFit="cover"
                            transition={1000}
                        />
                    </View>
                )}
            />
            <View style={styles.indicatorContainer}>
                {data.map((_, index) => {
                    const inputRange = [
                        (index - 1) * BANNER_WIDTH,
                        index * BANNER_WIDTH,
                        (index + 1) * BANNER_WIDTH,
                    ];

                    const width = scrollX.interpolate({
                        inputRange,
                        outputRange: [6, 20, 6],
                        extrapolate: 'clamp',
                    });

                    const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.3, 1, 0.3],
                        extrapolate: 'clamp',
                    });

                    const backgroundColor = scrollX.interpolate({
                        inputRange,
                        outputRange: [
                            theme.colors.gray[300],
                            theme.colors.primary[500],
                            theme.colors.gray[300],
                        ],
                        extrapolate: 'clamp',
                    });

                    return (
                        <Animated.View
                            key={index}
                            style={[
                                styles.indicator,
                                { width, opacity, backgroundColor }
                            ]}
                        />
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginHorizontal: 16,
        marginVertical: 12,
        height: 120,
    },
    slide: {
        width: BANNER_WIDTH,
        height: 120,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: theme.colors.gray[100],
    },
    image: {
        width: '100%',
        height: '100%',
    },
    indicatorContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    indicator: {
        height: 6,
        borderRadius: 3,
        marginHorizontal: 4,
    },
});

export default PromoBanner;
