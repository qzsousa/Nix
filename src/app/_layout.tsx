import { Fraunces_400Regular_Italic, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_500Medium, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { configureReanimatedLogger, ReanimatedLogLevel } from 'react-native-reanimated';

import { Actions, setupNotifications } from '@/lib/notifications';
import { useReminders } from '@/store/reminders';
import { useNixTheme } from '@/theme/use-nix-theme';

SplashScreen.preventAutoHideAsync();

// O useDerivedValue calcula o valor inicial durante o render (comportamento da
// própria biblioteca, usado pela grade do quadro); o modo estrito acusaria isso.
configureReanimatedLogger({ level: ReanimatedLogLevel.warn, strict: false });

/** Responde às ações das notificações ("Feito", "Mais 10 min") e ao toque. */
function useNotificationActions() {
  useEffect(() => {
    setupNotifications().catch(() => {});
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const id = response.notification.request.content.data?.reminderId;
      if (typeof id !== 'string') return;
      const store = useReminders.getState();
      const reminder = store.items.find((r) => r.id === id);
      if (!reminder) return;
      if (response.actionIdentifier === Actions.snooze) {
        store.snooze(id);
      } else if (response.actionIdentifier === Actions.done && reminder.repeat === 'none' && !reminder.done) {
        store.toggleDone(id);
      }
    });
    return () => sub.remove();
  }, []);
}

export default function RootLayout() {
  const [loaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_400Regular_Italic,
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_700Bold,
  });
  const t = useNixTheme();
  useNotificationActions();

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: t.bg }}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.bg },
          animation: 'fade_from_bottom',
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="reminder/[id]" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="note/[id]" />
        <Stack.Screen name="board/[id]" options={{ animation: 'fade' }} />
        <Stack.Screen name="settings" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
