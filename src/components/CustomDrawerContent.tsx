import { DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../styles';

// Conteúdo do menu lateral (roteiro 16): cabeçalho com a logo e a lista de telas.
// No celular ele abre pelo botão ☰ do menu superior ou deslizando da borda esquerda.
const CustomDrawerContent = (props: any) => {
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
      <Text style={styles.footer}>Olá, Usuário!</Text>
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
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.text3,
    textAlign: 'center',
    paddingVertical: 16,
  },
});

export default CustomDrawerContent;
