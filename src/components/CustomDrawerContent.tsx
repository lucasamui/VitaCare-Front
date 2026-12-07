import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import { LogOut } from 'lucide-react-native';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import { colors, fonts } from '../styles';

// Conteúdo do menu lateral (roteiro 16): cabeçalho com a logo e a lista de telas.
// No celular ele abre pelo botão ☰ do menu superior ou deslizando da borda esquerda.
const CustomDrawerContent = (props: any) => {
  const { username, logout } = useAuth();
  return (
    <DrawerContentScrollView {...props} contentContainerStyle={{ flex: 1, paddingTop: 0 }}>
      <LinearGradient
        colors={[colors.accent, '#2bbf9b']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Image source={require('../../assets/images/vitacare.png')} style={styles.avatar} />
        <Text style={styles.name}>
          Vita<Text style={styles.nameCare}>Care</Text>
        </Text>
        <Text style={styles.subtitle}>Sistema de gestão de clínica médica</Text>
      </LinearGradient>
      <View style={{ flex: 1, paddingTop: 10 }}>
        <DrawerItemList {...props} />
      </View>
      <View style={styles.footer}>
        <Text style={styles.footerText}>Olá, {username || 'Usuário'}!</Text>
        <Pressable style={styles.logout} onPress={logout} accessibilityRole="button">
          <LogOut size={16} color={colors.danger} />
          <Text style={styles.logoutText}>Sair</Text>
        </Pressable>
      </View>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: 48,
    paddingBottom: 22,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 20,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    color: '#fff',
    fontSize: 22,
    fontFamily: fonts.extrabold,
  },
  nameCare: {
    color: '#ffd9cd',
  },
  subtitle: {
    fontFamily: fonts.regular,
    color: '#fff',
    fontSize: 12,
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  footerText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text3,
  },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: colors.surface2,
  },
  logoutText: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.danger,
  },
});

export default CustomDrawerContent;
