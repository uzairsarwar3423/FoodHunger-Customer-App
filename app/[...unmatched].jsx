import { Redirect } from 'expo-router';

export default function UnmatchedRoute() {
    // In a hybrid app where React Navigation handles the routing,
    // we just want expo-router to stay out of the way on refresh.
    // Returning null or a Redirect to the root allows the RootLayout
    // (which renders AppNavigator) to take over.
    return null;
}
