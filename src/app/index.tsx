import { RedHatDisplay_800ExtraBold } from '@expo-google-fonts/red-hat-display';
import { RedHatMono_400Regular } from '@expo-google-fonts/red-hat-mono';
import {
  RedHatText_400Regular,
  RedHatText_500Medium,
  RedHatText_600SemiBold,
  RedHatText_700Bold,
  useFonts,
} from '@expo-google-fonts/red-hat-text';
import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Platform, Text, View } from 'react-native';
import { WEB_ZOOM } from '@/styles';

// no navegador, aumenta o tamanho de tudo (como o zoom de 110%)
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  (document.documentElement.style as any).zoom = String(WEB_ZOOM);
}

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
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text>VitaCare</Text>
          </View>
    </SafeAreaProvider>
  );
};

registerRootComponent(App);
