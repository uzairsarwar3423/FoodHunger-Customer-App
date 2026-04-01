import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { theme } from '../../theme';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

import authApi from '../../api/endpoints/auth';

const validationSchema = Yup.object().shape({
    email: Yup.string().email('Invalid email').required('Email is required'),
});

const ForgotPasswordScreen = ({ navigation }) => {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [submittedEmail, setSubmittedEmail] = useState('');
    const [error, setError] = useState(null);

    const handleSubmit = async (values) => {
        setIsLoading(true);
        setError(null);
        setSubmittedEmail(values.email);
        try {
            await authApi.forgotPassword(values.email);
            setIsSubmitted(true);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.successContent}>
                    <View style={styles.iconCircle}>
                        <MaterialCommunityIcons name="email-check" size={60} color={theme.colors.success} />
                    </View>
                    <Text style={styles.titleCenter}>Email Sent!</Text>
                    <Text style={styles.subtitleCenter}>
                        Check your inbox for reset instructions we&apos;ve sent to {submittedEmail}
                    </Text>
                    <Button
                        title="Back to Login"
                        onPress={() => navigation.navigate('Login')}
                        size="large"
                        style={styles.backButtonSuccess}
                    />
                    <TouchableOpacity style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn&apos;t receive code? </Text>
                        <Text style={styles.link}>Resend</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <Formik
                    initialValues={{ email: '' }}
                    validationSchema={validationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                        <ScrollView contentContainerStyle={styles.scrollContent}>
                            <View style={styles.header}>
                                <TouchableOpacity
                                    onPress={() => navigation.goBack()}
                                    style={styles.backButton}
                                >
                                    <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.textPrimary} />
                                </TouchableOpacity>

                                <View style={styles.illustrationContainer}>
                                    <MaterialCommunityIcons name="lock-reset" size={80} color={theme.colors.primary[500]} />
                                </View>

                                <Text style={styles.title}>Forgot Password?</Text>
                                <Text style={styles.subtitle}>
                                    Enter your email to receive instructions to reset your password.
                                </Text>
                            </View>

                            <View style={styles.form}>
                                <Input
                                    label="Email"
                                    placeholder="Enter your email"
                                    value={values.email}
                                    onChangeText={handleChange('email')}
                                    onBlur={handleBlur('email')}
                                    error={touched.email && errors.email}
                                    leftIcon={<MaterialCommunityIcons name="email-outline" size={20} color={theme.colors.gray[400]} />}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />

                                {error && <Text style={{ color: theme.colors.error, marginBottom: 10 }}>{error}</Text>}

                                <Button
                                    title="Send Reset Link"
                                    onPress={handleSubmit}
                                    loading={isLoading}
                                    size="large"
                                    style={styles.submitButton}
                                />

                                <TouchableOpacity
                                    onPress={() => navigation.goBack()}
                                    style={styles.footerLink}
                                >
                                    <Text style={styles.footerLinkText}>Back to Login</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    )}
                </Formik>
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
        marginBottom: theme.spacing.lg,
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
    form: {
        marginTop: theme.spacing.xl,
    },
    submitButton: {
        width: '100%',
        marginTop: theme.spacing.md,
    },
    footerLink: {
        marginTop: theme.spacing['2xl'],
        alignItems: 'center',
    },
    footerLinkText: {
        color: theme.colors.textSecondary,
        fontSize: theme.typography.fontSize.md,
        fontWeight: theme.typography.fontWeight.medium,
    },
    // Success state styles
    successContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing['2xl'],
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: theme.colors.success + '15',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: theme.spacing['2xl'],
    },
    titleCenter: {
        fontSize: 28,
        fontWeight: 'bold',
        color: theme.colors.textPrimary,
        marginBottom: theme.spacing.md,
    },
    subtitleCenter: {
        fontSize: theme.typography.fontSize.md,
        color: theme.colors.textSecondary,
        textAlign: 'center',
        marginBottom: theme.spacing['3xl'],
        lineHeight: 22,
    },
    backButtonSuccess: {
        width: '100%',
    },
    resendContainer: {
        flexDirection: 'row',
        marginTop: theme.spacing.xl,
    },
    resendText: {
        color: theme.colors.textSecondary,
    },
    link: {
        color: theme.colors.primary[500],
        fontWeight: theme.typography.fontWeight.bold,
    },
});

export default ForgotPasswordScreen;
