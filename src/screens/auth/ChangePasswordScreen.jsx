import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import authApi from '../../api/endpoints/auth';
import Toast from 'react-native-toast-message';

const ChangePasswordScreen = ({ navigation }) => {
    const [form, setForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    });

    const handleTogglePassword = (key) => {
        setShowPasswords(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = async () => {
        const { currentPassword, newPassword, confirmPassword } = form;

        if (!currentPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all password fields.');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New passwords do not match.');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'New password must be at least 6 characters long.');
            return;
        }

        setIsLoading(true);
        try {
            await authApi.changePassword(currentPassword, newPassword);
            Toast.show({
                type: 'success',
                text1: 'Password Changed',
                text2: 'Your password has been updated successfully.'
            });
            navigation.goBack();
        } catch (err) {
            Alert.alert('Error', err.response?.data?.message || 'Failed to change password');
        } finally {
            setIsLoading(false);
        }
    };

    const PasswordInput = ({ label, value, onChangeText, placeholder, showKey }) => (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.colors.gray[400]}
                    secureTextEntry={!showPasswords[showKey]}
                />
                <TouchableOpacity onPress={() => handleTogglePassword(showKey)}>
                    <Ionicons
                        name={showPasswords[showKey] ? 'eye-off-outline' : 'eye-outline'}
                        size={20}
                        color={theme.colors.gray[500]}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Change Password</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Text style={styles.description}>
                    Choose a strong password with at least 6 characters.
                </Text>

                <View style={styles.form}>
                    <PasswordInput
                        label="Current Password"
                        value={form.currentPassword}
                        onChangeText={(text) => setForm({ ...form, currentPassword: text })}
                        placeholder="Enter current password"
                        showKey="current"
                    />
                    <PasswordInput
                        label="New Password"
                        value={form.newPassword}
                        onChangeText={(text) => setForm({ ...form, newPassword: text })}
                        placeholder="Enter new password"
                        showKey="new"
                    />
                    <PasswordInput
                        label="Confirm New Password"
                        value={form.confirmPassword}
                        onChangeText={(text) => setForm({ ...form, confirmPassword: text })}
                        placeholder="Confirm new password"
                        showKey="confirm"
                    />

                    <TouchableOpacity
                        style={[styles.saveButton, isLoading && styles.disabledButton]}
                        onPress={handleSave}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <ActivityIndicator color={theme.colors.white} />
                        ) : (
                            <Text style={styles.saveButtonText}>Update Password</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[100],
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: theme.colors.textPrimary,
    },
    scrollContent: {
        padding: 24,
    },
    description: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: 32,
        lineHeight: 20,
    },
    form: {
        gap: 24,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textSecondary,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.gray[50],
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: theme.colors.gray[100],
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.textPrimary,
        height: '100%',
    },
    saveButton: {
        backgroundColor: theme.colors.primary[500],
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    disabledButton: {
        opacity: 0.7,
    },
    saveButtonText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default ChangePasswordScreen;
