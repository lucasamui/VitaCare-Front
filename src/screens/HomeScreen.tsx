import { DrawerScreenProps } from '@react-navigation/drawer';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight, BriefcaseMedical, CalendarCheck, Hash, Microscope, NotebookPen, ScrollText, Tablets, UserRound,
} from 'lucide-react-native';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Page, useWide } from '../components/ui';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { colors, colWidth, fonts, SHADOW } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Home'>;

const PRIMARY = [
  { route: 'CreateConsult', title: 'Nova consulta', desc: 'Agendar e registrar uma consulta médica', Icon: CalendarCheck },
  { route: 'CreateExam', title: 'Novo exame', desc: 'Solicitar um exame para um paciente', Icon: Microscope },
  { route: 'CreatePrescription', title: 'Nova receita', desc: 'Emitir uma receita médica', Icon: ScrollText },
] as const;

const SECONDARY = [
  { route: 'Patients', title: 'Pacientes', Icon: UserRound },
  { route: 'Doctors', title: 'Médicos', Icon: BriefcaseMedical },
  { route: 'Cids', title: 'CIDs', Icon: Hash },
  { route: 'Medications', title: 'Medicamentos', Icon: Tablets },
  { route: 'MedicalHistories', title: 'Históricos', Icon: NotebookPen },
] as const;

const HomeScreen = ({ navigation }: Props) => {
  const wide = useWide();

  return (
    <Page>
      <LinearGradient
        colors={['#0f8f74', '#13a88a', '#2bbf9d']}
        locations={[0, 0.6, 1]}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={styles.hero}
      >
        <View style={{ flexShrink: 1 }}>
          <Text style={styles.heroTag}>Painel da clínica</Text>
          <Text style={styles.heroTitle}>
            Olá! Bem-vindo(a) ao <Text style={styles.heroTitleSpan}>VitaCare</Text>
          </Text>
          <Text style={styles.heroText}>
            Agende consultas, solicite exames e emita receitas em poucos cliques.
          </Text>
        </View>
        {wide && <Image source={require('../../assets/images/vitacare.png')} style={styles.heroMark} />}
      </LinearGradient>

      <Text style={styles.sectionLabel}>Ações rápidas</Text>
      <View style={styles.grid16}>
        {PRIMARY.map(({ route, title, desc, Icon }) => (
          <Pressable
            key={route}
            onPress={() => navigation.navigate(route)}
            style={(state: any) => [
              styles.primaryCard,
              { width: wide ? colWidth(3, 16) : '100%' },
              state.hovered && styles.primaryCardHover,
            ]}
          >
            {(state: any) => (
              <>
                <View style={styles.primaryCardIcon}>
                  <Icon size={22} color={colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.primaryCardTitle}>{title}</Text>
                  <Text style={styles.primaryCardDesc}>{desc}</Text>
                </View>
                <ArrowRight
                  size={18}
                  color={state.hovered ? colors.coral : colors.text3}
                  style={state.hovered ? { transform: [{ translateX: 3 }] } : undefined}
                />
              </>
            )}
          </Pressable>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { marginTop: 40 }]}>Cadastros</Text>
      <View style={styles.grid12}>
        {SECONDARY.map(({ route, title, Icon }) => (
          <Pressable
            key={route}
            onPress={() => navigation.navigate(route)}
            style={(state: any) => [
              styles.secondaryCard,
              { width: wide ? colWidth(5, 12) : colWidth(2, 12) },
              state.hovered && styles.secondaryCardHover,
            ]}
          >
            <Icon size={18} color={colors.coral} />
            <Text style={styles.secondaryCardTitle}>{title}</Text>
          </Pressable>
        ))}
      </View>
    </Page>
  );
};

const styles = StyleSheet.create({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
    paddingVertical: 32,
    paddingHorizontal: 36,
    marginTop: 4,
    marginBottom: 36,
    borderRadius: 20,
    boxShadow: '0 12px 30px rgba(15, 143, 116, 0.25)',
  },
  heroTag: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    color: '#fff',
    fontFamily: fonts.semibold,
    fontSize: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  heroTitle: {
    color: '#fff',
    fontFamily: fonts.extrabold,
    fontSize: 30,
    letterSpacing: -0.8,
  },
  heroTitleSpan: {
    color: '#ffd9cd',
  },
  heroText: {
    color: '#fff',
    fontFamily: fonts.regular,
    fontSize: 15,
    marginTop: 8,
    opacity: 0.9,
  },
  heroMark: {
    width: 88,
    height: 88,
    borderRadius: 24,
    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.15)',
  },
  sectionLabel: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text,
    marginBottom: 14,
  },
  grid16: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  grid12: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 4,
  },
  primaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    boxShadow: SHADOW,
  },
  primaryCardHover: {
    borderColor: colors.accent,
    transform: [{ translateY: -2 }],
  },
  primaryCardIcon: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCardTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
  },
  primaryCardDesc: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19.5,
    color: colors.text2,
    marginTop: 2,
  },
  secondaryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 16,
    gap: 10,
  },
  secondaryCardHover: {
    borderColor: colors.coral,
    backgroundColor: '#fff8f5',
  },
  secondaryCardTitle: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.text,
  },
});

export default HomeScreen;
