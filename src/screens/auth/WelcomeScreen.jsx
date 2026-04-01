import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Image,
    TouchableOpacity,
    Dimensions
} from 'react-native';
import LottieView from 'lottie-react-native';
import { theme } from '../../theme';
import Button from '../../components/common/Button';

const { width } = Dimensions.get('window');

const WelcomeScreen = ({ navigation }) => {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Image Illustration */}
                <View style={styles.animationContainer}>
                    <Image
                        source={require('../../../assets/adaptive-icon.png')}
                        style={styles.illustration}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.textContainer}>
                    <Text style={styles.title}>FoodHunger</Text>
                    <Text style={styles.tagline}>Your favorite food, delivered fast</Text>
                </View>

                <View style={styles.buttonContainer}>
                    <Button
                        title="Get Started"
                        onPress={() => navigation.navigate('Register')}
                        size="large"
                        style={styles.button}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.link}>Login</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    content: {
        flex: 1,
        padding: theme.spacing['2xl'],
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    animationContainer: {
        flex: 2,
        justifyContent: 'center',
        alignItems: 'center',
        width: width * 0.8,
    },
    illustration: {
        width: '100%',
        height: '100%',
    },
    textContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        fontSize: 32,
        fontFamily: theme.typography.fontFamily.primary,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.primary[500],
        marginBottom: theme.spacing.sm,
    },
    tagline: {
        fontSize: theme.typography.fontSize.md,
        color: theme.colors.textSecondary,
        textAlign: 'center',
    },
    buttonContainer: {
        width: '100%',
        marginBottom: theme.spacing['2xl'],
    },
    button: {
        width: '100%',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: theme.spacing.lg,
    },
    footerText: {
        color: theme.colors.textSecondary,
        fontSize: theme.typography.fontSize.md,
    },
    link: {
        color: theme.colors.primary[500],
        fontSize: theme.typography.fontSize.md,
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export default WelcomeScreen;
