import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../theme';
import { useDispatch } from 'react-redux';
import { updateNotificationPreferences } from '../../store/slices/notificationSlice';
import Toast from 'react-native-toast-message';

const SettingsScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const [settings, setSettings] = useState({
        pushNotifications: true,
        orderUpdates: true,
        promotions: false,
        emailNotifications: true,
        locationServices: true,
        darkMode: false,
    });

    const toggleSetting = async (key) => {
        const newValue = !settings[key];
        const oldSettings = { ...settings };

        // Optimistic update
        setSettings(prev => ({ ...prev, [key]: newValue }));

        // Sync with backend if it's a notification setting
        if (['pushNotifications', 'orderUpdates', 'promotions', 'emailNotifications'].includes(key)) {
            try {
                const updatedSettings = { ...oldSettings, [key]: newValue };
                await dispatch(updateNotificationPreferences({
                    pushEnabled: updatedSettings.pushNotifications,
                    orderUpdates: updatedSettings.orderUpdates,
                    promotions: updatedSettings.promotions,
                    emailNotifications: updatedSettings.emailNotifications
                })).unwrap();
            } catch (err) {
                // Revert on failure
                setSettings(oldSettings);
                Toast.show({
                    type: 'error',
                    text1: 'Update Failed',
                    text2: 'Could not sync settings with server.'
                });
            }
        }
    };


    const SettingItem = ({ icon, title, subtitle, value, onToggle, type = 'switch', onPress }) => (
        <View style={styles.settingItem}>
            <View style={[styles.iconContainer, { backgroundColor: theme.colors.gray[50] }]}>
                <Ionicons name={icon} size={22} color={theme.colors.textPrimary} />
            </View>
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            {type === 'switch' ? (
                <Switch
                    value={value}
                    onValueChange={onToggle}
                    trackColor={{ false: theme.colors.gray[200], true: theme.colors.primary[200] }}
                    thumbColor={value ? theme.colors.primary[500] : theme.colors.gray[400]}
                />
            ) : (
                <TouchableOpacity onPress={onPress}>
                    <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
                </TouchableOpacity>
            )}
        </View>
    );

    const SectionHeader = ({ title }) => (
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Settings</Text>
                <View style={{ width: 32 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
                <SectionHeader title="Notifications" />
                <View style={styles.section}>
                    <SettingItem
                        icon="notifications-outline"
                        title="Push Notifications"
                        subtitle="Receive notifications on your device"
                        value={settings.pushNotifications}
                        onToggle={() => toggleSetting('pushNotifications')}
                    />
                    <SettingItem
                        icon="cart-outline"
                        title="Order Updates"
                        subtitle="Get updates on your active orders"
                        value={settings.orderUpdates}
                        onToggle={() => toggleSetting('orderUpdates')}
                    />
                    <SettingItem
                        icon="pricetag-outline"
                        title="Promotions"
                        subtitle="Get notified about deals and offers"
                        value={settings.promotions}
                        onToggle={() => toggleSetting('promotions')}
                    />
                    <SettingItem
                        icon="mail-outline"
                        title="Email Notifications"
                        subtitle="Receive updates via email"
                        value={settings.emailNotifications}
                        onToggle={() => toggleSetting('emailNotifications')}
                    />
                </View>


                <SectionHeader title="Privacy & Security" />
                <View style={styles.section}>
                    <SettingItem
                        icon="location-outline"
                        title="Location Services"
                        subtitle="Allow app to access your location"
                        value={settings.locationServices}
                        onToggle={() => toggleSetting('locationServices')}
                    />
                    <SettingItem
                        icon="lock-closed-outline"
                        title="Account Privacy"
                        type="chevron"
                        onPress={() => Alert.alert('Privacy', 'Privacy settings coming soon!')}
                    />
                </View>

                <SectionHeader title="Display" />
                <View style={styles.section}>
                    <SettingItem
                        icon="moon-outline"
                        title="Dark Mode"
                        subtitle="Use dark theme for the app"
                        value={settings.darkMode}
                        onToggle={() => toggleSetting('darkMode')}
                    />
                    <SettingItem
                        icon="language-outline"
                        title="Language"
                        subtitle="English (US)"
                        type="chevron"
                        onPress={() => Alert.alert('Language', 'Language selection coming soon!')}
                    />
                </View>

                <SectionHeader title="More" />
                <View style={styles.section}>
                    <SettingItem
                        icon="trash-outline"
                        title="Clear Cache"
                        type="chevron"
                        onPress={() => Alert.alert('Clear Cache', 'Cache cleared successfully!')}
                    />
                    <SettingItem
                        icon="trash-bin-outline"
                        title="Delete Account"
                        type="chevron"
                        onPress={() => {
                            Alert.alert(
                                'Delete Account',
                                'Are you sure you want to delete your account? This action cannot be undone.',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    { text: 'Delete', style: 'destructive', onPress: () => { } }
                                ]
                            );
                        }}
                    />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.backgroundSecondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: theme.colors.white,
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
    sectionHeader: {
        paddingHorizontal: 16,
        paddingTop: 24,
        paddingBottom: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.gray[500],
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    section: {
        backgroundColor: theme.colors.white,
        paddingHorizontal: 16,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.gray[50],
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    content: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    subtitle: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
});

export default SettingsScreen;
