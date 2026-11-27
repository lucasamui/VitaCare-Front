import { registerRootComponent } from 'expo';
import { Text, View } from 'react-native';

const App = () => (
  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
    <Text>VitaCare</Text>
  </View>
);

registerRootComponent(App);
