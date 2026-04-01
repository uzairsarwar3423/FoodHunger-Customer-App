import { useState } from 'react';
import { Animated } from 'react-native';

const AVERAGE_SPEED_KMH = 20;

export const useRiderTracking = (initialLocation) => {
    const [riderLat] = useState(new Animated.Value(initialLocation?.latitude || 0));
    const [riderLng] = useState(new Animated.Value(initialLocation?.longitude || 0));
    const [eta, setEta] = useState(null);
    const [distance, setDistance] = useState(null);

    const animateRider = (newLocation) => {
        if (!newLocation) return;

        Animated.parallel([
            Animated.timing(riderLat, {
                toValue: newLocation.latitude,
                duration: 1000,
                useNativeDriver: false,
            }),
            Animated.timing(riderLng, {
                toValue: newLocation.longitude,
                duration: 1000,
                useNativeDriver: false,
            }),
        ]).start();
    };

    const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371e3; // meters
        const phi1 = (lat1 * Math.PI) / 180;
        const phi2 = (lat2 * Math.PI) / 180;
        const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
        const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

        const a =
            Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c; // in meters
    };

    const updateETA = (currentLocation, destination) => {
        if (!currentLocation || !destination) return;

        const d = calculateDistance(
            currentLocation.latitude,
            currentLocation.longitude,
            destination.latitude,
            destination.longitude
        );
        setDistance(d);

        // time = distance / speed
        const speedMps = (AVERAGE_SPEED_KMH * 1000) / 3600;
        const timeSec = d / speedMps;
        const mins = Math.ceil(timeSec / 60);
        setEta(mins);
    };

    return {
        riderLat,
        riderLng,
        eta,
        distance,
        animateRider,
        updateETA,
    };
};

export default useRiderTracking;
