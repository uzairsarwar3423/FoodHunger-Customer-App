import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import 'react-native-reanimated';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSocket } from '@/hooks/useSocket';
import { store } from '@/store';
import { setupInterceptors } from '@/api/interceptors';
import AppNavigator from '@/navigation/AppNavigator';
import ConnectionStatusHandler from '@/components/common/ConnectionStatusHandler';

// Initialize API Interceptors
setupInterceptors();

function SocketManager({ children }: { children: React.ReactNode }) {
  useSocket();
  return <>{children}</>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <SocketManager>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <ConnectionStatusHandler />
            <AppNavigator />
            <StatusBar style="auto" />
          </ThemeProvider>
        </SocketManager>
        <Toast />
      </Provider>
    </SafeAreaProvider>
  );
}
