import React from 'react';
import {
    View,
    TouchableOpacity,
    StyleSheet
} from 'react-native';
import { theme } from '../../theme';

const Card = ({
    children,
    onPress,
    style,
    elevation = 'sm'
}) => {
    const Container = onPress ? TouchableOpacity : View;

    return (
        <Container
            onPress={onPress}
            activeOpacity={0.8}
            style={[
                styles.card,
                theme.shadows[elevation],
                style
            ]}
        >
            {children}
        </Container>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.white,
        borderRadius: theme.spacing.borderRadius.lg,
        padding: theme.spacing.lg,
    },
});

export default Card;
