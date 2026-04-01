import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ScrollView
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../../theme';
import Button from '../../components/common/Button';

const OTPVerificationScreen = ({ navigation, route }) => {
    const [phoneNumber] = useState(route?.params?.phone || '+92 300 1234567');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(60);
    const inputs = useRef([]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleChange = (text, index) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (text && index < 5) {
            inputs.current[index + 1].focus();
        }
    };

    useEffect(() => {
        if (otp.every(digit => digit !== '')) {
            handleVerify();
        }
    }, [otp]);

    const handleVerify = () => {
        navigation.replace('Main');
    };

    const handleResend = () => {
        setTimer(60);
        // Add resend logic here
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputs.current[index - 1].focus();
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                        >
                            <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.textPrimary} />
                        </TouchableOpacity>

                        <View style={styles.illustrationContainer}>
                            <MaterialCommunityIcons name="cellphone-message" size={80} color={theme.colors.primary[500]} />
                        </View>

                        <Text style={styles.title}>Verify Phone</Text>
                        <Text style={styles.subtitle}>
                            Enter the 6-digit code sent to {phoneNumber}
                        </Text>
                    </View>

                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => (inputs.current[index] = ref)}
                                style={[
                                    styles.otpInput,
                                    otp[index] ? styles.otpInputActive : null
                                ]}
                                maxLength={1}
                                keyboardType="number-pad"
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                autoFocus={index === 0}
                            />
                        ))}
                    </View>

                    <Button
                        title="Verify Code"
                        onPress={() => navigation.replace('Main')}
                        size="large"
                        disabled={otp.some(d => !d)}
                        style={styles.verifyButton}
                    />

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Didn&apos;t receive code? </Text>
                        <TouchableOpacity onPress={handleResend} disabled={timer > 0}>
                            <Text style={[styles.link, timer > 0 && styles.linkDisabled]}>
                                Resend {timer > 0 ? `(${timer}s)` : ''}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        padding: theme.spacing.xl,
    },
    header: {
        marginTop: theme.spacing.xl,
        marginBottom: theme.spacing['2xl'],
    },
    backButton: {
        marginBottom: theme.spacing.xl,
    },
    illustrationContainer: {
        alignItems: 'center',
        marginVertical: theme.spacing['2xl'],
    },
    title: {
        fontSize: 28,
        fontFamily: theme.typography.fontFamily.primary,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.textPrimary,
        marginBottom: theme.spacing.sm,
    },
    subtitle: {
        fontSize: theme.typography.fontSize.md,
        color: theme.colors.textSecondary,
        lineHeight: 22,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginVertical: theme.spacing['2xl'],
        gap: theme.spacing.sm,
    },
    otpInput: {
        width: 45,
        height: 55,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        borderRadius: theme.spacing.borderRadius.md,
        fontSize: 24,
        fontWeight: 'bold',
        textAlign: 'center',
        color: theme.colors.textPrimary,
        backgroundColor: '#fff',
    },
    otpInputActive: {
        borderColor: theme.colors.primary[500],
        backgroundColor: theme.colors.primary[50],
    },
    verifyButton: {
        width: '100%',
        marginTop: theme.spacing.xl,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: theme.spacing['2xl'],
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
    linkDisabled: {
        color: theme.colors.gray[400],
    },
});

export default OTPVerificationScreen;
