import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { ConfirmProvider } from '@/components/ConfirmModal';
import { ToastProvider } from '@/components/Toast';
import DrawerNavigator from '@/navigation/DrawerNavigator';
import LoginScreen from '@/screens/LoginScreen';
import { RedHatDisplay_800ExtraBold } from '@expo-google-fonts/red-hat-display';
import { RedHatMono_400Regular } from '@expo-google-fonts/red-hat-mono';
import {
  RedHatText_400Regular,
  RedHatText_500Medium,
  RedHatText_600SemiBold,
  RedHatText_700Bold,
  useFonts,
} from '@expo-google-fonts/red-hat-text';
import { NavigationContainer } from '@react-navigation/native';
import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ActivityIndicator, Platform, View } from 'react-native';
import { colors, WEB_ZOOM } from '@/styles';

// no navegador, aumenta o tamanho de tudo (como o zoom de 110%)
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  (document.documentElement.style as any).zoom = String(WEB_ZOOM);
}

// Sem login mostra a tela de login; com login, o app normal (menu e telas)
const Root = () => {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (status === 'signedOut') return <LoginScreen />;

  return (
    <NavigationContainer>
      <DrawerNavigator />
    </NavigationContainer>
  );
};

const App = () => {
  // carrega as fontes do VitaCare antes de mostrar o app
  const [fontsLoaded] = useFonts({
    RedHatText_400Regular,
    RedHatText_500Medium,
    RedHatText_600SemiBold,
    RedHatText_700Bold,
    RedHatDisplay_800ExtraBold,
    RedHatMono_400Regular,
  });

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ToastProvider>
          <ConfirmProvider>
            <Root />
          </ConfirmProvider>
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

registerRootComponent(App);
