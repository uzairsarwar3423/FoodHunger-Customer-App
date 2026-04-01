import React from 'react';
import MapView, { Marker } from 'react-native-maps';

const AppMapView = ({ style, region, onRegionChangeComplete, onPress, markerPosition }) => {
    return (
        <MapView
            style={style}
            region={region}
            onRegionChangeComplete={onRegionChangeComplete}
            onPress={onPress}
        >
            {markerPosition && <Marker coordinate={markerPosition} />}
        </MapView>
    );
};

export default AppMapView;
