// ============================================================
// FreshCart — Root Layout (expo-router)
// ============================================================
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { Colors } from '../src/constants/theme';
import { useAppStore } from '../src/store/appStore';
import {
  registerForPushNotificationsAsync,
  subscribeToNotifications,
} from '../src/services/notificationService';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { profile } = useAppStore();
  const [fontsLoaded] = useFonts({
    // Using system fonts — extend with custom fonts here
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  useEffect(() => {
    registerForPushNotificationsAsync(profile?.phoneNumber, profile?.defaultAddress);
    const unsubscribe = subscribeToNotifications(profile?.phoneNumber);
    return unsubscribe;
  }, [profile?.phoneNumber, profile?.defaultAddress]);

  if (!fontsLoaded) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          presentation: 'card',
          headerStyle: { backgroundColor: Colors.primary },
          headerTintColor: Colors.white,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="product/[id]" options={{ title: 'Product Details' }} />
        <Stack.Screen name="campaign/[id]" options={{ title: 'Group Buy Campaign' }} />
        <Stack.Screen name="checkout/index" options={{ headerShown: false }} />
        <Stack.Screen name="orders/[id]" options={{ title: 'Order Details' }} />
        <Stack.Screen name="cart/index" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>
    </>
  );
}
