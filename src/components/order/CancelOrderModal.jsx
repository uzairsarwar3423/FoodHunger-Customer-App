import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';

const REASONS = [
    'Want to change delivery address',
    'Want to modify order items',
    'Delivery taking too long',
    'Found a better deal',
    'Other reasons'
];

const CancelOrderModal = ({ visible, onClose, onConfirm, isLoading }) => {
    const [selectedReason, setSelectedReason] = useState(null);
    const [otherReason, setOtherReason] = useState('');

    const handleConfirm = () => {
        const finalReason = selectedReason === 'Other reasons' ? otherReason : selectedReason;
        onConfirm(finalReason);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.container}
                >
                    <View style={styles.content}>
                        <View style={styles.header}>
                            <Text style={styles.title}>Cancel Order</Text>
                            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                                <Ionicons name="close" size={24} color={theme.colors.gray[400]} />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.subtitle}>Please select a reason for cancellation:</Text>

                        <ScrollView style={styles.reasonsList} showsVerticalScrollIndicator={false}>
                            {REASONS.map((reason) => (
                                <TouchableOpacity
                                    key={reason}
                                    style={styles.reasonItem}
                                    onPress={() => setSelectedReason(reason)}
                                >
                                    <View style={[
                                        styles.radio,
                                        selectedReason === reason && styles.radioSelected
                                    ]}>
                                        {selectedReason === reason && <View style={styles.radioInner} />}
                                    </View>
                                    <Text style={[
                                        styles.reasonText,
                                        selectedReason === reason && styles.selectedReasonText
                                    ]}>
                                        {reason}
                                    </Text>
                                </TouchableOpacity>
                            ))}

                            {selectedReason === 'Other reasons' && (
                                <TextInput
                                    style={styles.otherInput}
                                    placeholder="Please specify your reason..."
                                    value={otherReason}
                                    onChangeText={setOtherReason}
                                    multiline
                                    numberOfLines={3}
                                />
                            )}
                        </ScrollView>

                        <View style={styles.footer}>
                            <TouchableOpacity
                                style={styles.backButton}
                                onPress={onClose}
                                disabled={isLoading}
                            >
                                <Text style={styles.backText}>Go Back</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.confirmButton,
                                    (!selectedReason || (selectedReason === 'Other reasons' && !otherReason)) && styles.disabledButton,
                                    isLoading && styles.disabledButton
                                ]}
                                onPress={handleConfirm}
                                disabled={!selectedReason || (selectedReason === 'Other reasons' && !otherReason) || isLoading}
                            >
                                <Text style={styles.confirmText}>
                                    {isLoading ? 'Cancelling...' : 'Yes, Cancel Order'}
                                </Text>
                            </TouchableOpacity>
                        </View>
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
        justifyContent: 'center',
        padding: 20,
    },
    container: {
        width: '100%',
    },
    content: {
        backgroundColor: theme.colors.white,
        borderRadius: 24,
        padding: 24,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: theme.colors.textPrimary,
    },
    closeButton: {
        padding: 4,
    },
    subtitle: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: 20,
    },
    reasonsList: {
        marginBottom: 20,
    },
    reasonItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    radio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: theme.colors.gray[300],
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    radioSelected: {
        borderColor: theme.colors.primary[500],
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: theme.colors.primary[500],
    },
    reasonText: {
        fontSize: 15,
        color: theme.colors.textPrimary,
        fontWeight: '500',
    },
    selectedReasonText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    otherInput: {
        backgroundColor: theme.colors.gray[50],
        borderRadius: 12,
        padding: 12,
        marginTop: 12,
        fontSize: 14,
        textAlignVertical: 'top',
        height: 80,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    footer: {
        flexDirection: 'row',
        gap: 12,
    },
    backButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    backText: {
        fontSize: 15,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    confirmButton: {
        flex: 2,
        backgroundColor: theme.colors.error,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    confirmText: {
        fontSize: 15,
        fontWeight: '700',
        color: theme.colors.white,
    },
});

export default CancelOrderModal;
