import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import {
    fetchAddresses,
    setSelectedAddress,
    deleteAddress,
} from '../../store/slices/addressSlice';
import EmptyState from '../../components/common/EmptyState';
import BouncyButton from '../../components/common/BouncyButton';

const SelectAddressScreen = ({ navigation }) => {
    const dispatch = useDispatch();
    const { addresses, selectedAddress, isLoading } = useSelector(state => state.address);
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        dispatch(fetchAddresses());
    }, [dispatch]);

    const onRefresh = async () => {
        setRefreshing(true);
        await dispatch(fetchAddresses());
        setRefreshing(false);
    };

    const handleSelectAddress = (address) => {
        dispatch(setSelectedAddress(address));
    };

    const handleEditAddress = (address) => {
        navigation.navigate('AddEditAddress', { address });
    };

    const handleDeleteAddress = (id) => {
        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => dispatch(deleteAddress(id))
                }
            ]
        );
    };

    const getAddressIcon = (label) => {
        switch (label?.toLowerCase()) {
            case 'home': return 'home-outline';
            case 'work': return 'briefcase-outline';
            default: return 'location-outline';
        }
    };

    const renderEmptyState = () => (
        <EmptyState
            icon="location-outline"
            title="No saved addresses found"
            subtitle="Add your delivery address to get started with your orders."
            actionLabel="Add New Address"
            onAction={() => navigation.navigate('AddEditAddress')}
        />
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Address</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary[500]}
                        colors={[theme.colors.primary[500]]}
                    />
                }
            >
                {/* Add New Address Button */}
                <BouncyButton
                    style={styles.addButton}
                    onPress={() => navigation.navigate('AddEditAddress')}
                >
                    <View style={styles.addIconContainer}>
                        <Ionicons name="add" size={24} color={theme.colors.primary[500]} />
                    </View>
                    <Text style={styles.addButtonText}>Add New Address</Text>
                </BouncyButton>

                {isLoading && addresses.length === 0 ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
                    </View>
                ) : addresses.length > 0 ? (
                    addresses.map(address => (
                        <TouchableOpacity
                            key={address.id}
                            style={[
                                styles.addressCard,
                                selectedAddress?.id === address.id && styles.selectedCard
                            ]}
                            onPress={() => handleSelectAddress(address)}
                        >
                            <View style={styles.addressHeader}>
                                <View style={styles.labelContainer}>
                                    <Ionicons
                                        name={getAddressIcon(address.label)}
                                        size={20}
                                        color={theme.colors.primary[500]}
                                    />
                                    <Text style={styles.addressLabel}>{address.label}</Text>
                                    {address.isDefault && (
                                        <View style={styles.defaultBadge}>
                                            <Text style={styles.defaultText}>Default</Text>
                                        </View>
                                    )}
                                </View>
                                {selectedAddress?.id === address.id && (
                                    <Ionicons name="checkmark-circle" size={24} color={theme.colors.primary[500]} />
                                )}
                            </View>

                            <Text style={styles.addressText} numberOfLines={2}>
                                {address.fullAddress}
                            </Text>

                            <View style={styles.addressActions}>
                                <TouchableOpacity
                                    onPress={() => handleEditAddress(address)}
                                    style={styles.actionButton}
                                >
                                    <Text style={styles.editText}>Edit</Text>
                                </TouchableOpacity>
                                {!address.isDefault && (
                                    <TouchableOpacity
                                        onPress={() => handleDeleteAddress(address.id)}
                                        style={styles.actionButton}
                                    >
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    renderEmptyState()
                )}
            </ScrollView>

            <View style={styles.footer}>
                <BouncyButton
                    style={[styles.confirmButton, !selectedAddress && styles.disabledButton]}
                    onPress={() => navigation.goBack()}
                    disabled={!selectedAddress}
                >
                    <Text style={styles.confirmButtonText}>Confirm Address</Text>
                </BouncyButton>
            </View>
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
    scrollContent: {
        padding: 16,
        flexGrow: 1,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: theme.colors.primary[100],
        borderStyle: 'dashed',
    },
    addIconContainer: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: theme.colors.primary[50],
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    addButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.primary[500],
    },
    addressCard: {
        backgroundColor: theme.colors.white,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: 'transparent',
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    selectedCard: {
        borderColor: theme.colors.primary[500],
    },
    addressHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    addressLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginLeft: 8,
    },
    defaultBadge: {
        backgroundColor: theme.colors.primary[50],
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
        marginLeft: 8,
    },
    defaultText: {
        fontSize: 10,
        fontWeight: '700',
        color: theme.colors.primary[500],
        textTransform: 'uppercase',
    },
    addressText: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginBottom: 12,
        lineHeight: 20,
    },
    addressActions: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
        paddingTop: 12,
    },
    actionButton: {
        marginRight: 24,
    },
    editText: {
        color: theme.colors.primary[500],
        fontWeight: '600',
    },
    deleteText: {
        color: theme.colors.error,
        fontWeight: '600',
    },
    loadingContainer: {
        padding: 40,
        alignItems: 'center',
        flex: 1,
        justifyContent: 'center',
    },
    footer: {
        backgroundColor: theme.colors.white,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    confirmButton: {
        backgroundColor: theme.colors.primary[500],
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: theme.colors.gray[300],
    },
    confirmButtonText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default SelectAddressScreen;
