import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import { useEffect, useState, useCallback } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as Notifications from 'expo-notifications';
import '../global.css';
import '@/i18n';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/hooks/useAuthStore';
import { useTaskStore } from '@/hooks/useTaskStore';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

// Configure notifications handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appIsReady, setAppIsReady] = useState(false);
  const { isFirstLaunch, isAuthenticated, checkFirstLaunch, loadLocalPhoto, listenToAuthChanges } = useAuthStore();
  const { loadGamification, loadTasks } = useTaskStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Start listening to auth changes immediately
    listenToAuthChanges();
    
    async function prepare() {
      try {
        await checkFirstLaunch();
        await loadLocalPhoto();
        await loadGamification();
        await loadTasks();
        // Wait exactly 3 seconds for the splash screen as requested
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Request notification permissions
        const { status } = await Notifications.requestPermissionsAsync();
        if (status !== 'granted') {
          console.log('Notification permissions not granted');
        }
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }
    prepare();
  }, [checkFirstLaunch, loadLocalPhoto, loadGamification]);

  useEffect(() => {
    if (!appIsReady || isFirstLaunch === null) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';

    if (isFirstLaunch) {
      if (!inOnboarding) {
        router.replace('/onboarding');
      }
    } else if (!isAuthenticated) {
      if (!inAuthGroup) {
        router.replace('/(auth)/login');
      }
    } else if (isAuthenticated) {
      if (inAuthGroup || inOnboarding) {
        router.replace('/(tabs)');
      }
    }
  }, [appIsReady, isFirstLaunch, isAuthenticated, segments, router]);

  // Handle notification tap
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(response => {
      // Navigate to tasks screen when tapped
      router.push('/(tabs)/tasks');
    });

    return () => subscription.remove();
  }, [router]);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  if (!appIsReady) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <Stack>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
          <Stack.Screen name="add-task" options={{ presentation: 'modal', headerShown: false }} />
        </Stack>
        <StatusBar style="auto" />
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
