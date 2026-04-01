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
    firstName: Yup.string().max(100, 'Max 100 characters').required('First name is required'),
    lastName: Yup.string().max(100, 'Max 100 characters').required('Last name is required'),
    email: Yup.string().email('Invalid email').required('Email is required'),
    phone: Yup.string()
        .matches(/^[3][0-9]{9}$/, 'Phone must be 10 digits starting with 3')
        .required('Phone is required'),
    password: Yup.string()
        .min(8, 'Password must be at least 8 characters')
        .matches(/[a-z]/, 'Must contain one lowercase letter')
        .matches(/[A-Z]/, 'Must contain one uppercase letter')
        .matches(/[0-9]/, 'Must contain one number')
        .matches(/[@$!%*?&#]/, 'Must contain one special character (@$!%*?&#)')
        .required('Password is required'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Confirmation required'),
    agreeTerms: Yup.boolean().oneOf([true], 'You must agree to terms'),
});

const RegisterScreen = ({ navigation }) => {
    const { register, isLoading } = useAuth();
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async (values) => {
        const { firstName, lastName, email, phone, password } = values;
        const userData = {
            firstName,
            lastName,
            email,
            phone: `+92${phone}`,
            password,
        };

        console.log('Registering with userData:', userData);
        const result = await register(userData);
        if (register.fulfilled.match(result)) {
            navigation.navigate('OTPVerification', { phone: `+92 ${phone}` });
        }
    };

    const getPasswordStrength = (password) => {
        if (!password) return 0;
        let strength = 0;
        if (password.length >= 8) strength += 0.2;
        if (/[a-z]/.test(password)) strength += 0.2;
        if (/[A-Z]/.test(password)) strength += 0.2;
        if (/[0-9]/.test(password)) strength += 0.2;
        if (/[@$!%*?&#]/.test(password)) strength += 0.2;
        return strength;
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.flex}
            >
                <Formik
                    initialValues={{
                        firstName: '',
                        lastName: '',
                        email: '',
                        phone: '',
                        password: '',
                        confirmPassword: '',
                        agreeTerms: false
                    }}
                    validationSchema={validationSchema}
                    onSubmit={handleRegister}
                >
                    {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched, isValid }) => {
                        const strength = getPasswordStrength(values.password);
                        const strengthColor = strength < 0.34 ? theme.colors.error : strength < 0.67 ? theme.colors.warning : theme.colors.success;

                        return (
                            <ScrollView contentContainerStyle={styles.scrollContent}>
                                <View style={styles.header}>
                                    <TouchableOpacity
                                        onPress={() => navigation.goBack()}
                                        style={styles.backButton}
                                    >
                                        <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.textPrimary} />
                                    </TouchableOpacity>
                                    <Text style={styles.title}>Create Account</Text>
                                    <Text style={styles.subtitle}>Sign up to get started</Text>
                                </View>

                                <View style={styles.form}>
                                    <View style={styles.row}>
                                        <View style={styles.flex}>
                                            <Input
                                                label="First Name"
                                                placeholder="John"
                                                value={values.firstName}
                                                onChangeText={handleChange('firstName')}
                                                onBlur={handleBlur('firstName')}
                                                error={touched.firstName && errors.firstName}
                                                leftIcon={<MaterialCommunityIcons name="account-outline" size={20} color={theme.colors.gray[400]} />}
                                            />
                                        </View>
                                        <View style={styles.flex}>
                                            <Input
                                                label="Last Name"
                                                placeholder="Doe"
                                                value={values.lastName}
                                                onChangeText={handleChange('lastName')}
                                                onBlur={handleBlur('lastName')}
                                                error={touched.lastName && errors.lastName}
                                            />
                                        </View>
                                    </View>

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

                                    <Input
                                        label="Phone Number"
                                        placeholder="3XX XXXXXXX"
                                        value={values.phone}
                                        onChangeText={handleChange('phone')}
                                        onBlur={handleBlur('phone')}
                                        error={touched.phone && errors.phone}
                                        leftIcon={<Text style={styles.phonePrefix}>+92 </Text>}
                                        keyboardType="phone-pad"
                                    />

                                    <View style={styles.passwordContainer}>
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

                                        {values.password.length > 0 && (
                                            <View style={styles.strengthWrapper}>
                                                <View style={styles.strengthBarContainer}>
                                                    <View style={[styles.strengthBar, { width: `${strength * 100}%`, backgroundColor: strengthColor }]} />
                                                </View>
                                                <Text style={[styles.strengthText, { color: strengthColor }]}>
                                                    {strength < 0.34 ? 'Weak' : strength < 0.67 ? 'Medium' : 'Strong'}
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <Input
                                        label="Confirm Password"
                                        placeholder="Repeat your password"
                                        value={values.confirmPassword}
                                        onChangeText={handleChange('confirmPassword')}
                                        onBlur={handleBlur('confirmPassword')}
                                        error={touched.confirmPassword && errors.confirmPassword}
                                        secureTextEntry={!showPassword}
                                        leftIcon={<MaterialCommunityIcons name="lock-check-outline" size={20} color={theme.colors.gray[400]} />}
                                    />

                                    <TouchableOpacity
                                        style={styles.checkboxContainer}
                                        onPress={() => setFieldValue('agreeTerms', !values.agreeTerms)}
                                    >
                                        <MaterialCommunityIcons
                                            name={values.agreeTerms ? "checkbox-marked" : "checkbox-blank-outline"}
                                            size={24}
                                            color={values.agreeTerms ? theme.colors.primary[500] : theme.colors.gray[400]}
                                        />
                                        <Text style={styles.checkboxText}>
                                            I agree to <Text style={styles.linkInline}>Terms & Conditions</Text> and <Text style={styles.linkInline}>Privacy Policy</Text>
                                        </Text>
                                    </TouchableOpacity>
                                    {touched.agreeTerms && errors.agreeTerms && <Text style={styles.errorText}>{errors.agreeTerms}</Text>}

                                    <Button
                                        title="Create Account"
                                        onPress={handleSubmit}
                                        loading={isLoading}
                                        size="large"
                                        disabled={!values.agreeTerms || !isValid}
                                        style={styles.registerButton}
                                    />
                                </View>

                                <View style={styles.footer}>
                                    <Text style={styles.footerText}>Already have an account? </Text>
                                    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                        <Text style={styles.link}>Login</Text>
                                    </TouchableOpacity>
                                </View>
                            </ScrollView>
                        );
                    }}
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
        marginBottom: theme.spacing.lg,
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
        marginTop: theme.spacing.md,
    },
    row: {
        flexDirection: 'row',
        gap: theme.spacing.md,
    },
    phonePrefix: {
        fontSize: theme.typography.fontSize.md,
        color: theme.colors.textPrimary,
        fontWeight: theme.typography.fontWeight.medium,
    },
    passwordContainer: {
        marginBottom: theme.spacing.sm,
    },
    strengthWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: -theme.spacing.sm,
        marginBottom: theme.spacing.md,
        gap: theme.spacing.sm,
    },
    strengthBarContainer: {
        flex: 1,
        height: 4,
        backgroundColor: theme.colors.gray[200],
        borderRadius: 2,
        overflow: 'hidden',
    },
    strengthBar: {
        height: '100%',
    },
    strengthText: {
        fontSize: theme.typography.fontSize.xs,
        fontWeight: theme.typography.fontWeight.bold,
        width: 50,
    },
    checkboxContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: theme.spacing.xl,
        gap: theme.spacing.sm,
    },
    checkboxText: {
        flex: 1,
        color: theme.colors.textSecondary,
        fontSize: theme.typography.fontSize.sm,
    },
    linkInline: {
        color: theme.colors.primary[500],
        fontWeight: theme.typography.fontWeight.medium,
    },
    registerButton: {
        width: '100%',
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

export default RegisterScreen;
