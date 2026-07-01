import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AlertProvider } from '@/template';
import { EdenProvider } from '@/contexts/EdenContext';

export default function RootLayout() {
  return (
    <AlertProvider>
      <SafeAreaProvider>
        <EdenProvider>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="game/[id]" />
            <Stack.Screen name="advanced-settings" options={{ headerShown: false }} />
            <Stack.Screen name="driver-manager" options={{ headerShown: false }} />
            <Stack.Screen name="controls-mapping" options={{ headerShown: false }} />
            <Stack.Screen name="gamepad-mapping" options={{ headerShown: false }} />
          </Stack>
        </EdenProvider>
      </SafeAreaProvider>
    </AlertProvider>
  );
}
