import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import CustomDrawerContent from '../components/CustomDrawerContent';
import TopBar from '../components/TopBar';
import { useMobile } from '../components/ui';
import { fonts } from '../styles';
import CidDetailScreen from '../screens/CidDetailScreen';
import CidsScreen, { Cid } from '../screens/CidsScreen';
import CreateCidScreen from '../screens/CreateCidScreen';
import EditCidScreen from '../screens/EditCidScreen';
import HomeScreen from '../screens/HomeScreen';


export type DrawerParamList = {
  Home: undefined;
  Cids: undefined;
  CreateCid: undefined;
  EditCid: { cid: Cid };
  CidDetail: { cid: Cid };
};

const Drawer = createDrawerNavigator<DrawerParamList>();

const DrawerNavigator = () => {
  // no celular o menu lateral também abre deslizando o dedo da borda esquerda
  const mobile = useMobile();
  return (
    <Drawer.Navigator
      initialRouteName="Home"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        drawerActiveTintColor: '#0f8f74',
        drawerLabelStyle: { marginLeft: 0, fontSize: 16, fontFamily: fonts.medium },
        drawerStyle: { backgroundColor: '#fff', width: 270 },
        drawerType: 'front',
        // o cabeçalho de todas as telas é o menu superior do VitaCare
        header: (props) => <TopBar {...props} />,
        swipeEnabled: mobile,
      }}
    >
      <Drawer.Screen
        name="Home"
        component={HomeScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          title: 'Início',
        }}
      />
      <Drawer.Screen
        name="Cids"
        component={CidsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="pricetag-outline" size={size} color={color} />,
          title: 'CIDs',
        }}
      />
      <Drawer.Screen
        name="CreateCid"
        component={CreateCidScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo CID' }}
      />
      <Drawer.Screen
        name="EditCid"
        component={EditCidScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar CID' }}
      />
      <Drawer.Screen
        name="CidDetail"
        component={CidDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'CID' }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
