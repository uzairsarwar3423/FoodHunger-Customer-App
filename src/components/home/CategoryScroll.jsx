import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import BouncyButton from '../common/BouncyButton';

export const CategoryItem = ({ category, isActive, onPress }) => {
    return (
        <BouncyButton onPress={onPress} style={styles.itemContainer}>
            <View style={[
                styles.circleContainer,
                isActive ? styles.activeCircle : styles.inactiveCircle
            ]}>
                {category.icon ? (
                    <Image
                        source={typeof category.icon === 'string' ? { uri: category.icon } : category.icon}
                        style={styles.icon}
                        contentFit="contain"
                    />
                ) : category.iconName ? (
                    <Ionicons name={category.iconName} size={32} color={isActive ? theme.colors.primary[500] : theme.colors.gray[600]} />
                ) : (
                    <Text style={styles.emoji}>{category.emoji}</Text>
                )}
            </View>
            <Text style={[
                styles.name,
                isActive ? styles.activeName : styles.inactiveName
            ]}>
                {category.name}
            </Text>
        </BouncyButton>
    );
};

const CategoryScroll = ({ categories = [], selectedCategoryId, onSelectCategory }) => {
    // Add "All" as first item if not present
    const data = [{ id: 'all', name: 'All', iconName: 'restaurant-outline' }, ...categories];

    return (
        <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={data}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            renderItem={({ item }) => (
                <CategoryItem
                    category={item}
                    isActive={selectedCategoryId === item.id}
                    onPress={() => onSelectCategory(item.id)}
                />
            )}
        />
    );
};

const styles = StyleSheet.create({
    listContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    itemContainer: {
        alignItems: 'center',
        marginRight: 16,
    },
    circleContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 2,
    },
    activeCircle: {
        borderColor: theme.colors.primary[500],
        backgroundColor: theme.colors.primary[50],
    },
    inactiveCircle: {
        borderColor: theme.colors.gray[100],
        backgroundColor: theme.colors.gray[50],
    },
    icon: {
        width: 40,
        height: 40,
    },
    emoji: {
        fontSize: 30,
    },
    name: {
        fontSize: 12,
        fontFamily: theme.typography.fontFamily.secondary,
        fontWeight: theme.typography.fontWeight.medium,
    },
    activeName: {
        color: theme.colors.primary[500],
    },
    inactiveName: {
        color: theme.colors.gray[600],
    },
});

export default CategoryScroll;
