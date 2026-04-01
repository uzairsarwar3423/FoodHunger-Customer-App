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
import { useAuth } from '../../hooks/useAuth';

const validationSchema = Yup.object().shape({
    identifier: Yup.string().required('Email or phone is required'),
    password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

const LoginScreen = ({ navigation }) => {
    const { login, isLoading } = useAuth();
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (values) => {
        const result = await login(values);
        if (login.fulfilled.match(result)) {
            navigation.replace('Main');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <Formik
                    initialValues={{ identifier: '', password: '' }}
                    validationSchema={validationSchema}
                    onSubmit={handleLogin}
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
                                <Text style={styles.title}>Welcome Back!</Text>
                                <Text style={styles.subtitle}>Login to your account</Text>
                            </View>

                            <View style={styles.form}>
                                <Input
                                    label="Email or Phone"
                                    placeholder="Enter email or phone number"
                                    value={values.identifier}
                                    onChangeText={handleChange('identifier')}
                                    onBlur={handleBlur('identifier')}
                                    error={touched.identifier && errors.identifier}
                                    leftIcon={<MaterialCommunityIcons name="account-outline" size={20} color={theme.colors.gray[400]} />}
                                    autoCapitalize="none"
                                />

                                <Input
                                    label="Password"
                                    placeholder="Enter your password"
                                    value={values.password}
                                    onChangeText={handleChange('password')}
                                    onBlur={handleBlur('password')}
                                    error={touched.password && errors.password}
                                    secureTextEntry={!showPassword}
                                    leftIcon={<MaterialCommunityIcons name="lock-outline" size={20} color={theme.colors.gray[400]} />}
                                    rightIcon={
                                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                            <MaterialCommunityIcons
                                                name={showPassword ? "eye-off-outline" : "eye-outline"}
                                                size={20}
                                                color={theme.colors.gray[400]}
                                            />
                                        </TouchableOpacity>
                                    }
                                />

                                <TouchableOpacity
                                    onPress={() => navigation.navigate('ForgotPassword')}
                                    style={styles.forgotPassword}
                                >
                                    <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                                </TouchableOpacity>

                                <Button
                                    title="Login"
                                    onPress={handleSubmit}
                                    loading={isLoading}
                                    size="large"
                                    style={styles.loginButton}
                                />

                                <View style={styles.dividerContainer}>
                                    <View style={styles.divider} />
                                    <Text style={styles.dividerText}>Or continue with</Text>
                                    <View style={styles.divider} />
                                </View>

                                <View style={styles.socialContainer}>
                                    <TouchableOpacity style={styles.socialButton}>
                                        <MaterialCommunityIcons name="google" size={24} color={theme.colors.textPrimary} />
                                        <Text style={styles.socialButtonText}>Google</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity style={styles.socialButton}>
                                        <MaterialCommunityIcons name="facebook" size={24} color="#1877F2" />
                                        <Text style={styles.socialButtonText}>Facebook</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.footer}>
                                <Text style={styles.footerText}>Don&apos;t have an account? </Text>
                                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                    <Text style={styles.link}>Sign Up</Text>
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
        paddingBottom: theme.spacing['4xl'],
    },
    header: {
        marginTop: theme.spacing.xl,
        marginBottom: theme.spacing['2xl'],
    },
    backButton: {
        marginBottom: theme.spacing.xl,
    },
    title: {
        fontSize: 28,
        fontFamily: theme.typography.fontFamily.primary,
        fontWeight: theme.typography.fontWeight.bold,
        color: theme.colors.textPrimary,
        marginBottom: theme.spacing.xs,
    },
    subtitle: {
        fontSize: theme.typography.fontSize.md,
        color: theme.colors.textSecondary,
    },
    form: {
        marginTop: theme.spacing.xl,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: theme.spacing.xl,
    },
    forgotPasswordText: {
        color: theme.colors.primary[500],
        fontWeight: theme.typography.fontWeight.semibold,
    },
    loginButton: {
        width: '100%',
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: theme.spacing['2xl'],
    },
    divider: {
        flex: 1,
        height: 1,
        backgroundColor: theme.colors.gray[200],
    },
    dividerText: {
        marginHorizontal: theme.spacing.md,
        color: theme.colors.textSecondary,
        fontSize: theme.typography.fontSize.sm,
    },
    socialContainer: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    socialButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 50,
        borderWidth: 1,
        borderColor: theme.colors.gray[200],
        borderRadius: theme.spacing.borderRadius.md,
        gap: theme.spacing.sm,
    },
    socialButtonText: {
        fontSize: theme.typography.fontSize.md,
        fontWeight: theme.typography.fontWeight.medium,
        color: theme.colors.textPrimary,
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
});

export default LoginScreen;
