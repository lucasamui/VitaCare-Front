import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles';

// Título de seção com a barrinha coral (ex.: "Dados Pessoais")
const SectionTitle = ({ title, top = 0 }: { title: string; top?: number }) => (
  <View style={[styles.sectionTitle, { marginTop: top }]}>
    <View style={styles.sectionTitleBar} />
    <Text style={styles.sectionTitleText}>{title}</Text>
  </View>
);

export default SectionTitle;
