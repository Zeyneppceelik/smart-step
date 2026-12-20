import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { AssistantProvider, useAssistant } from '../application/AssistantProvider';
import { ToastProvider } from '../presentation/Toast';
import { colors, tones } from '../presentation/theme';

function Navigator() {
  const { session } = useAssistant();
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  // Font yüklenemezse uygulama sistem fontuyla açılır.
  if (session === 'loading' || !(fontsLoaded || fontError)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={tones.violet.main} />
      </View>
    );
  }
  return (
    <>
      <StatusBar style={session === 'signedIn' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={session === 'signedIn'}>
          <Stack.Screen name="(tabs)" />
        </Stack.Protected>
        <Stack.Protected guard={session === 'signedOut'}>
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AssistantProvider>
      <ToastProvider>
        <Navigator />
      </ToastProvider>
    </AssistantProvider>
  );
}
