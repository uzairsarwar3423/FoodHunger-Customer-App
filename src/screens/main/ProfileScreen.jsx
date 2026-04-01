import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Alert,
    RefreshControl,
    Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import MenuOption from '../../components/profile/MenuOption';
import { logout } from '../../store/slices/authSlice';
import { fetchOrders } from '../../store/slices/orderSlice';
import { fetchAddresses } from '../../store/slices/addressSlice';
import { fetchFavorites } from '../../store/slices/favoriteSlice';
import ProfileSkeleton from '../../components/common/skeletons/ProfileSkeleton';
import BouncyButton from '../../components/common/BouncyButton';

const ProfileScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user, isLoading } = useSelector(state => state.auth);
    const { orders } = useSelector(state => state.order);
    const { addresses } = useSelector(state => state.address);
    const { favorites } = useSelector(state => state.favorite);
    const favoritesCount = favorites?.length || 0;

    const [refreshing, setRefreshing] = useState(false);

    const loadData = useCallback(async () => {
        dispatch(fetchOrders());
        dispatch(fetchAddresses());
        dispatch(fetchFavorites());
    }, [dispatch]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    if (isLoading && !user) {
        return <ProfileSkeleton />;
    }

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const handleLogout = () => {
        if (Platform.OS === 'web') {
            const confirm = window.confirm('Are you sure you want to logout?');
            if (confirm) {
                dispatch(logout());
            }
        } else {
            Alert.alert(
                'Logout',
                'Are you sure you want to logout?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    {
                        text: 'Logout',
                        style: 'destructive',
                        onPress: () => {
                            dispatch(logout());
                        }
                    }
                ]
            );
        }
    };

    const totalSpent = orders.reduce((sum, order) => {
        if (order.status === 'delivered') {
            return sum + (order.total || order.totalAmount || 0);
        }
        return sum;
    }, 0);

    const StatCard = ({ number, label }) => (
        <View style={styles.statCard}>
            <Text style={styles.statNumber}>{number}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: user?.avatarUrl || 'https://placehold.co/150' }}
                            style={styles.avatar}
                            contentFit="cover"
                            transition={500}
                        />
                        <BouncyButton style={styles.editAvatarButton} onPress={() => { }}>
                            <Ionicons name="camera" size={18} color={theme.colors.white} />
                        </BouncyButton>
                    </View>

                    <View style={styles.userInfo}>
                        <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
                        <Text style={styles.userDetails}>{user?.email}</Text>
                        {user?.phone && <Text style={styles.userDetails}>{user?.phone}</Text>}
                    </View>

                    <BouncyButton
                        style={styles.editProfileButton}
                        onPress={() => navigation.navigate('EditProfile')}
                    >
                        <Text style={styles.editProfileText}>Edit Profile</Text>
                    </BouncyButton>
                </View>

                {/* Stats Section */}
                <View style={styles.statsSection}>
                    <StatCard number={orders.length} label="Orders" />
                    <StatCard number={favoritesCount} label="Favorites" />
                    <StatCard number={`Rs. ${totalSpent}`} label="Spent" />
                </View>

                {/* Menu Options */}
                <View style={styles.menuSection}>
                    <MenuOption
                        icon="heart-outline"
                        title="Favorite Restaurants"
                        onPress={() => navigation.navigate('Favorites')}
                    />
                    <MenuOption
                        icon="location-outline"
                        title="Saved Addresses"
                        badge={addresses.length}
                        onPress={() => navigation.navigate('Addresses')}
                    />
                    <MenuOption
                        icon="notifications-outline"
                        title="Notifications"
                        onPress={() => navigation.navigate('Notifications')}
                    />
                    <MenuOption
                        icon="settings-outline"
                        title="Settings"
                        onPress={() => navigation.navigate('Settings')}
                    />
                    <MenuOption
                        icon="help-circle-outline"
                        title="Help & Support"
                        onPress={() => navigation.navigate('Help')}
                    />
                    <MenuOption
                        icon="document-text-outline"
                        title="Terms & Conditions"
                        onPress={() => navigation.navigate('Terms')}
                    />
                    <MenuOption
                        icon="lock-closed-outline"
                        title="Privacy Policy"
                        onPress={() => navigation.navigate('Privacy')}
                    />
                    <MenuOption
                        icon="information-circle-outline"
                        title="About"
                        subtitle="Version 1.0.0"
                        onPress={() => navigation.navigate('About')}
                    />
                </View>

                <View style={styles.logoutSection}>
                    <BouncyButton style={styles.logoutButton} onPress={handleLogout}>
                        <View style={styles.logoutIconContainer}>
                            <Ionicons name="log-out-outline" size={24} color={theme.colors.error} />
                        </View>
                        <Text style={styles.logoutText}>Logout</Text>
                    </BouncyButton>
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
        backgroundColor: theme.colors.white,
        padding: 24,
        alignItems: 'center',
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 5,
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: theme.colors.gray[100],
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: theme.colors.primary[500],
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: theme.colors.white,
    },
    userInfo: {
        alignItems: 'center',
    },
    userName: {
        fontSize: 22,
        fontWeight: '800',
        color: theme.colors.textPrimary,
        marginBottom: 4,
    },
    userDetails: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: 2,
    },
    editProfileButton: {
        marginTop: 16,
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
    },
    editProfileText: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    statsSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: -20,
        zIndex: 10,
    },
    statCard: {
        backgroundColor: theme.colors.white,
        width: '30%',
        paddingVertical: 16,
        alignItems: 'center',
        borderRadius: 16,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    statNumber: {
        fontSize: 16,
        fontWeight: '800',
        color: theme.colors.primary[500],
    },
    statLabel: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 4,
    },
    menuSection: {
        marginTop: 24,
        backgroundColor: theme.colors.white,
        borderRadius: 20,
        marginHorizontal: 16,
        overflow: 'hidden',
    },
    logoutSection: {
        marginTop: 24,
        marginHorizontal: 16,
    },
    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        padding: 16,
        borderRadius: 16,
    },
    logoutIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoutText: {
        marginLeft: 16,
        fontSize: 16,
        fontWeight: '700',
        color: theme.colors.error,
    },
});

export default ProfileScreen;
