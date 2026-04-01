import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { theme } from '../theme';

// Placeholder Screens
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OTPVerificationScreen from '../screens/auth/OTPVerificationScreen';

const Stack = createStackNavigator();

const AuthNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: {
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 0,
                },
                headerTintColor: theme.colors.primary[500],
                headerTitleStyle: {
                    fontWeight: theme.typography.fontWeight.bold,
                },
                headerBackTitleVisible: false,
            }}
        >
            <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Reset Password' }} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} options={{ title: 'Verification' }} />
        </Stack.Navigator>
    );
};

export default AuthNavigator;
