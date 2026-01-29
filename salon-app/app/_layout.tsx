import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_700Bold,
  useFonts,
} from '@expo-google-fonts/montserrat';
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

import { BookingProvider } from '../src/context/BookingContext';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../src/context/AuthContext';

const queryClient = new QueryClient();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    'SF-Pro-Display-Bold': require('../assets/images/SF-Pro-Display-Bold.otf'),
    'SF-Pro-Display-Medium': require('../assets/images/SF-Pro-Display-Medium.otf'),
    'SF-Pro-Display-Regular': require('../assets/images/SF-Pro-Display-Regular.otf'),
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      setTimeout(() => {
        SplashScreen.hideAsync();
      }, 1000);
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BookingProvider>
          <Stack screenOptions={{
            headerShown: false,
          }} />
        </BookingProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
