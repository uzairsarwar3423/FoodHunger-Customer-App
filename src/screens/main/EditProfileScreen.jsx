import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Image,
    ActivityIndicator,
    Alert,
    Platform
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../../theme';
import { updateProfile, uploadAvatar } from '../../store/slices/authSlice';
import Toast from 'react-native-toast-message';

const EditProfileScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user, isLoading } = useSelector(state => state.auth);

    const [form, setForm] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || '',
    });

    const [avatarUri, setAvatarUri] = useState(user?.avatarUrl);
    const [isUploading, setIsUploading] = useState(false);

    const handleSave = async () => {
        if (!form.firstName.trim() || !form.lastName.trim()) {
            Alert.alert('Error', 'Please enter your first and last name.');
            return;
        }

        try {
            await dispatch(updateProfile(form)).unwrap();
            Toast.show({
                type: 'success',
                text1: 'Profile Updated',
                text2: 'Your profile has been updated successfully.'
            });
            navigation.goBack();
        } catch (err) {
            Alert.alert('Error', err || 'Failed to update profile');
        }
    };

    const pickImage = async () => {
        console.log('pickImage called');
        // Request permission
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        console.log('Media library permission status:', status);
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need permission to access your photos.');
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({

            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            uploadImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        console.log('takePhoto called');
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        console.log('Camera permission status:', status);
        if (status !== 'granted') {
            Alert.alert('Permission Denied', 'We need permission to access your camera.');
            return;
        }

        const result = await ImagePicker.launchCameraAsync({

            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.7,
        });

        if (!result.canceled) {
            uploadImage(result.assets[0].uri);
        }
    };

    const uploadImage = async (uri) => {
        console.log('uploadImage called with URI:', uri);
        setIsUploading(true);
        try {
            const formData = new FormData();

            if (Platform.OS === 'web') {
                // On Web, we must provide a Blob/File object to FormData
                const response = await fetch(uri);
                const blob = await response.blob();
                const filename = uri.split('/').pop() || 'avatar.jpg';
                formData.append('avatar', blob, filename);
            } else {
                const filename = uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image`;
                console.log('File details:', { filename, type });

                formData.append('avatar', {
                    uri,
                    name: filename,
                    type
                });
            }

            console.log('Dispatching uploadAvatar...');
            await dispatch(uploadAvatar(formData)).unwrap();
            setAvatarUri(uri);
            Toast.show({
                type: 'success',
                text1: 'Avatar Updated',
                text2: 'Your profile picture has been updated.'
            });
        } catch (err) {
            Alert.alert('Error', err || 'Failed to upload image');
        } finally {
            setIsUploading(false);
        }
    };

    const handleAvatarPress = () => {
        console.log('Avatar pressed');
        if (Platform.OS === 'web') {
            pickImage();
        } else {
            Alert.alert(
                'Change Photo',
                'Select an option',
                [
                    {
                        text: 'Take Photo',
                        onPress: () => {
                            console.log('Take Photo selected');
                            takePhoto();
                        }
                    },
                    {
                        text: 'Choose from Gallery',
                        onPress: () => {
                            console.log('Gallery selected');
                            pickImage();
                        }
                    },
                    { text: 'Cancel', style: 'cancel' }
                ]
            );
        }
    };



    const InputField = ({ label, value, onChangeText, placeholder, keyboardType = 'default', editable = true, rightIcon }) => (
        <View style={styles.inputGroup}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.inputContainer, !editable && styles.disabledInput]}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.colors.gray[400]}
                    keyboardType={keyboardType}
                    editable={editable}
                />
                {rightIcon}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={handleSave} disabled={isLoading || isUploading}>
                    {isLoading ? (
                        <ActivityIndicator color={theme.colors.primary[500]} />
                    ) : (
                        <Text style={styles.saveText}>Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Avatar Section */}
                <View style={styles.avatarSection}>
                    <TouchableOpacity onPress={handleAvatarPress} disabled={isUploading}>
                        <View style={styles.avatarWrapper}>
                            <Image
                                source={{ uri: avatarUri || 'https://placehold.co/150' }}
                                style={styles.avatar}
                            />
                            {isUploading ? (
                                <View style={[styles.avatarOverlay, styles.uploadingOverlay]}>
                                    <ActivityIndicator color={theme.colors.white} />
                                </View>
                            ) : (
                                <View style={styles.avatarOverlay}>
                                    <Ionicons name="camera" size={20} color={theme.colors.white} />
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.avatarHint}>Tap to change photo</Text>
                </View>

                {/* Form Section */}
                <View style={styles.form}>
                    <InputField
                        label="First Name"
                        value={form.firstName}
                        onChangeText={(text) => setForm({ ...form, firstName: text })}
                        placeholder="Enter your first name"
                    />
                    <InputField
                        label="Last Name"
                        value={form.lastName}
                        onChangeText={(text) => setForm({ ...form, lastName: text })}
                        placeholder="Enter your last name"
                    />
                    <InputField
                        label="Email Address"
                        value={user?.email}
                        editable={false}
                        rightIcon={
                            <View style={styles.verifiedBadge}>
                                <Ionicons name="checkmark-circle" size={16} color={theme.colors.success} />
                                <Text style={styles.verifiedText}>Verified</Text>
                            </View>
                        }
                    />
                    <InputField
                        label="Phone Number"
                        value={form.phone}
                        onChangeText={(text) => setForm({ ...form, phone: text })}
                        placeholder="+92 300 1234567"
                        keyboardType="phone-pad"
                    />

                    <TouchableOpacity
                        style={styles.changePasswordButton}
                        onPress={() => navigation.navigate('ChangePassword')}
                    >
                        <Text style={styles.changePasswordText}>Change Password</Text>
                        <Ionicons name="chevron-forward" size={18} color={theme.colors.primary[500]} />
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
    saveText: {
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.primary[500],
    },
    scrollContent: {
        padding: 24,
    },
    avatarSection: {
        alignItems: 'center',
        marginBottom: 32,
    },
    avatarWrapper: {
        position: 'relative',
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: theme.colors.gray[100],
    },
    avatarOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.primary[500],
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.colors.white,
    },
    uploadingOverlay: {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: 'rgba(0,0,0,0.4)',
        borderWidth: 0,
    },
    avatarHint: {
        marginTop: 12,
        fontSize: 14,
        color: theme.colors.textSecondary,
        fontWeight: '500',
    },
    form: {
        gap: 20,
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
    disabledInput: {
        backgroundColor: theme.colors.gray[100],
        borderColor: theme.colors.gray[200],
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: theme.colors.success,
    },
    verifiedText: {
        fontSize: 11,
        fontWeight: '700',
        color: theme.colors.success,
        marginLeft: 4,
    },
    changePasswordButton: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
        marginTop: 12,
    },
    changePasswordText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.primary[500],
    },
});

export default EditProfileScreen;
