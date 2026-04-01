import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    Image,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StarRating from 'react-native-star-rating-widget';
import { theme } from '../../theme';

const RatingModal = ({ visible, onClose, onSubmit, restaurant, isLoading }) => {
    const [restaurantRating, setRestaurantRating] = useState(0);
    const [foodRating, setFoodRating] = useState(0);
    const [comment, setComment] = useState('');

    const handleSubmit = () => {
        if (restaurantRating === 0) return;
        onSubmit({
            restaurantRating,
            foodRating: foodRating || restaurantRating,
            comment
        });
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.container}
                >
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <Text style={styles.title}>Rate Your Experience</Text>
                            <TouchableOpacity onPress={onClose}>
                                <Ionicons name="close" size={24} color={theme.colors.gray[400]} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View style={styles.restaurantSection}>
                                <Image source={{ uri: restaurant?.logoUrl }} style={styles.logo} />
                                <Text style={styles.resName}>{restaurant?.name}</Text>
                                <Text style={styles.resSubtitle}>How was your overall experience?</Text>
                            </View>

                            <View style={styles.ratingGroup}>
                                <Text style={styles.ratingLabel}>Restaurant Rating</Text>
                                <StarRating
                                    rating={restaurantRating}
                                    onChange={setRestaurantRating}
                                    color={theme.colors.primary[500]}
                                    starSize={32}
                                />
                            </View>

                            <View style={styles.ratingGroup}>
                                <Text style={styles.ratingLabel}>Food Quality</Text>
                                <StarRating
                                    rating={foodRating}
                                    onChange={setFoodRating}
                                    color={theme.colors.primary[500]}
                                    starSize={28}
                                />
                            </View>

                            <View style={styles.commentSection}>
                                <Text style={styles.ratingLabel}>Tell us more (Optional)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Write your feedback here..."
                                    value={comment}
                                    onChangeText={setComment}
                                    multiline
                                    numberOfLines={4}
                                />
                            </View>
                        </ScrollView>

                        <TouchableOpacity
                            style={[
                                styles.submitButton,
                                restaurantRating === 0 && styles.disabledButton,
                                isLoading && styles.disabledButton
                            ]}
                            onPress={handleSubmit}
                            disabled={restaurantRating === 0 || isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color={theme.colors.white} />
                            ) : (
                                <Text style={styles.submitText}>Submit Review</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        width: '100%',
    },
    content: {
        backgroundColor: theme.colors.white,
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        maxHeight: '90%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    restaurantSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: theme.colors.gray[50],
        marginBottom: 12,
    },
    resName: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    resSubtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginTop: 4,
    },
    ratingGroup: {
        alignItems: 'center',
        marginBottom: 24,
    },
    ratingLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginBottom: 12,
    },
    commentSection: {
        marginBottom: 32,
    },
    input: {
        backgroundColor: theme.colors.gray[50],
        borderRadius: 16,
        padding: 16,
        fontSize: 14,
        textAlignVertical: 'top',
        height: 100,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    submitButton: {
        backgroundColor: theme.colors.primary[500],
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: Platform.OS === 'ios' ? 20 : 0,
    },
    disabledButton: {
        backgroundColor: theme.colors.gray[300],
    },
    submitText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default RatingModal;
