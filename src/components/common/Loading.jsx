import React from 'react';
import {
    View,
    ActivityIndicator,
    StyleSheet,
    Dimensions
} from 'react-native';
import { theme } from '../../theme';

const Loading = ({
    fullScreen = false,
    size = 'large',
    color = theme.colors.primary[500]
}) => {
    if (fullScreen) {
        return (
            <View style={styles.fullScreen}>
                <ActivityIndicator size={size} color={color} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <ActivityIndicator size={size} color={color} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: theme.spacing.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullScreen: {
        flex: 1,
        height: Dimensions.get('window').height,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.colors.white,
    },
});

export default Loading;
