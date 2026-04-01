import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Switch,
    ActivityIndicator,
    Alert,
    Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppMapView from '../../components/common/AppMapView';
import * as Location from 'expo-location';
import { useDispatch, useSelector } from 'react-redux';
import { theme } from '../../theme';
import { addAddress, updateAddress } from '../../store/slices/addressSlice';

const { width } = Dimensions.get('window');

const AddEditAddressScreen = ({ navigation, route }) => {
    const dispatch = useDispatch();
    const { address } = route.params || {};
    const isEditMode = !!address;

    const [label, setLabel] = useState(address?.label || 'Home');
    const [fullAddress, setFullAddress] = useState(address?.fullAddress || '');
    const [city, setCity] = useState(address?.city || 'Lahore');
    const [landmark, setLandmark] = useState(address?.deliveryInstructions || '');
    const [isDefault, setIsDefault] = useState(address?.isDefault || false);
    const [isLoading, setIsLoading] = useState(false);

    const [mapRegion, setMapRegion] = useState({
        latitude: address?.latitude || 31.5204,
        longitude: address?.longitude || 74.3587,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
    });

    const [markerPosition, setMarkerPosition] = useState({
        latitude: address?.latitude || 31.5204,
        longitude: address?.longitude || 74.3587,
    });

    useEffect(() => {
        if (!isEditMode) {
            getCurrentLocation();
        }
    }, []);

    const getCurrentLocation = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission denied', 'Allow location access to find your current address.');
            return;
        }

        setIsLoading(true);
        try {
            let location = await Location.getCurrentPositionAsync({});
            const newPos = {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
            };
            setMarkerPosition(newPos);
            setMapRegion({
                ...mapRegion,
                ...newPos,
            });

            // Reverse geocode to get address string
            let geocode = await Location.reverseGeocodeAsync(newPos);
            if (geocode.length > 0) {
                const addr = geocode[0];
                const addressString = `${addr.name || ''}, ${addr.street || ''}, ${addr.district || ''}`;
                setFullAddress(addressString);
                if (addr.city) setCity(addr.city);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMapPress = (e) => {
        const newPos = e.nativeEvent.coordinate;
        setMarkerPosition(newPos);
    };

    const handleSave = async () => {
        if (!fullAddress.trim()) {
            Alert.alert('Error', 'Please enter your complete address.');
            return;
        }

        const addressData = {
            label,
            fullAddress,
            city,
            deliveryInstructions: landmark,
            isDefault,
            latitude: markerPosition.latitude,
            longitude: markerPosition.longitude,
            state: 'Punjab', // Defaulting for MVP
            postalCode: '54000', // Defaulting for MVP
        };

        setIsLoading(true);
        try {
            if (isEditMode) {
                await dispatch(updateAddress({ id: address.id, data: addressData })).unwrap();
            } else {
                await dispatch(addAddress(addressData)).unwrap();
            }
            navigation.goBack();
        } catch (err) {
            Alert.alert('Error', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.textPrimary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{isEditMode ? 'Edit' : 'Add'} Address</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Map View */}
                <View style={styles.mapCard}>
                    <AppMapView
                        style={styles.map}
                        region={mapRegion}
                        onRegionChangeComplete={setMapRegion}
                        onPress={handleMapPress}
                        markerPosition={markerPosition}
                    />
                    <TouchableOpacity
                        style={styles.locationButton}
                        onPress={getCurrentLocation}
                    >
                        <Ionicons name="locate" size={20} color={theme.colors.primary[500]} />
                        <Text style={styles.locationButtonText}>Use Current Location</Text>
                    </TouchableOpacity>
                </View>

                {/* Form Section */}
                <View style={styles.formSection}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Complete Address</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={fullAddress}
                            onChangeText={setFullAddress}
                            placeholder="House/Flat No., Street Name, Area"
                            multiline
                            numberOfLines={3}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Area/Landmark (Optional)</Text>
                        <TextInput
                            style={styles.input}
                            value={landmark}
                            onChangeText={setLandmark}
                            placeholder="E.g., Near Main Market"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>City</Text>
                        <TextInput
                            style={styles.input}
                            value={city}
                            onChangeText={setCity}
                            placeholder="Lahore"
                        />
                    </View>

                    <Text style={styles.label}>Save As</Text>
                    <View style={styles.typeOptions}>
                        {['Home', 'Work', 'Other'].map((type) => (
                            <TouchableOpacity
                                key={type}
                                style={[
                                    styles.typeChip,
                                    label === type && styles.selectedChip
                                ]}
                                onPress={() => setLabel(type)}
                            >
                                <Ionicons
                                    name={
                                        type === 'Home' ? 'home' :
                                            type === 'Work' ? 'briefcase' : 'location'
                                    }
                                    size={16}
                                    color={label === type ? theme.colors.white : theme.colors.textSecondary}
                                />
                                <Text style={[
                                    styles.typeChipText,
                                    label === type && styles.selectedChipText
                                ]}>
                                    {type}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.defaultToggle}>
                        <View>
                            <Text style={styles.defaultLabel}>Set as default address</Text>
                            <Text style={styles.defaultSublabel}>Use this as your primary delivery address</Text>
                        </View>
                        <Switch
                            value={isDefault}
                            onValueChange={setIsDefault}
                            trackColor={{ false: theme.colors.gray[200], true: theme.colors.primary[200] }}
                            thumbColor={isDefault ? theme.colors.primary[500] : theme.colors.gray[400]}
                        />
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.saveButton, isLoading && styles.disabledButton]}
                    onPress={handleSave}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color={theme.colors.white} />
                    ) : (
                        <Text style={styles.saveButtonText}>{isEditMode ? 'Update' : 'Save'} Address</Text>
                    )}
                </TouchableOpacity>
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
    },
    mapCard: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        height: 250,
        position: 'relative',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    locationButton: {
        position: 'absolute',
        bottom: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        shadowColor: theme.colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    locationButtonText: {
        marginLeft: 6,
        fontSize: 12,
        fontWeight: '600',
        color: theme.colors.primary[500],
    },
    formSection: {
        backgroundColor: theme.colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
        marginBottom: 8,
    },
    input: {
        backgroundColor: theme.colors.gray[50],
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        color: theme.colors.textPrimary,
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    typeOptions: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    typeChip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        marginRight: 10,
    },
    selectedChip: {
        backgroundColor: theme.colors.primary[500],
        borderColor: theme.colors.primary[500],
    },
    typeChipText: {
        fontSize: 14,
        color: theme.colors.textSecondary,
        marginLeft: 6,
        fontWeight: '500',
    },
    selectedChipText: {
        color: theme.colors.white,
    },
    defaultToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    defaultLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.textPrimary,
    },
    defaultSublabel: {
        fontSize: 12,
        color: theme.colors.textSecondary,
        marginTop: 2,
    },
    footer: {
        backgroundColor: theme.colors.white,
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: theme.colors.gray[100],
    },
    saveButton: {
        backgroundColor: theme.colors.primary[500],
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    disabledButton: {
        backgroundColor: theme.colors.gray[300],
    },
    saveButtonText: {
        color: theme.colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default AddEditAddressScreen;
