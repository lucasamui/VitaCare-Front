import { DrawerHeaderProps } from '@react-navigation/drawer';
import {
  BriefcaseMedical, CalendarCheck, Hash, LogOut, Menu, Microscope, NotebookPen, ScrollText, Tablets, UserRound,
} from 'lucide-react-native';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../auth/AuthContext';
import { colors, fonts, WEB_ZOOM } from '../styles';
import { useMobile } from './ui';

// Largura mínima para logo + menu caberem numa linha só (abaixo disso o menu vai para baixo da logo)
const ROW_MIN_WIDTH = 1100;

// Itens do menu: tela da lista, texto, ícone e as telas que deixam o item ativo
const MENU = [
  { route: 'Consults', label: 'Consultas', Icon: CalendarCheck, group: ['Consults', 'CreateConsult', 'EditConsult', 'ConsultDetail'] },
  { route: 'Exams', label: 'Exames', Icon: Microscope, group: ['Exams', 'CreateExam', 'EditExam', 'ExamDetail'] },
  { route: 'Prescriptions', label: 'Receitas', Icon: ScrollText, group: ['Prescriptions', 'CreatePrescription', 'EditPrescription', 'PrescriptionDetail'] },
  null,
  { route: 'Patients', label: 'Pacientes', Icon: UserRound, group: ['Patients', 'CreatePatient', 'EditPatient', 'PatientDetail'] },
  { route: 'Doctors', label: 'Médicos', Icon: BriefcaseMedical, group: ['Doctors', 'CreateDoctor', 'EditDoctor', 'DoctorDetail'] },
  null,
  { route: 'Cids', label: 'CIDs', Icon: Hash, group: ['Cids', 'CreateCid', 'EditCid', 'CidDetail'] },
  { route: 'Medications', label: 'Medicamentos', Icon: Tablets, group: ['Medications', 'CreateMedication', 'EditMedication', 'MedicationDetail'] },
  { route: 'MedicalHistories', label: 'Históricos', Icon: NotebookPen, group: ['MedicalHistories', 'CreateMedicalHistory', 'EditMedicalHistory', 'MedicalHistoryDetail'] },
];

// Menu superior do VitaCare, usado como cabeçalho de todas as telas do Drawer
const TopBar = ({ navigation, route }: DrawerHeaderProps) => {
  const wide = useWindowDimensions().width / WEB_ZOOM >= ROW_MIN_WIDTH;
  const mobile = useMobile();
  // espaço do relógio/notch no topo do iPhone (no navegador é 0)
  const { top } = useSafeAreaInsets();
  const { logout } = useAuth();

  const logo = (
    <Pressable style={styles.logo} onPress={() => navigation.navigate('Home')}>
      <Image source={require('../../assets/images/vitacare.png')} style={styles.logoMark} />
      <Text style={styles.logoText}>
        Vita<Text style={styles.logoCare}>Care</Text>
      </Text>
    </Pressable>
  );

  // Celular: botão ☰ (à esquerda) + logo; o botão abre o menu lateral (Drawer do roteiro 16)
  if (mobile) {
    return (
      <View style={[styles.topbar, { height: 64 + top, paddingTop: top }]}>
        <View style={[styles.inner, styles.innerMobile]}>
          <Pressable style={styles.menuBtn} onPress={() => navigation.openDrawer()} accessibilityLabel="Abrir menu">
            <Menu size={24} color={colors.text} />
          </Pressable>
          {logo}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.topbar, !wide && styles.topbarNarrow, { paddingTop: top }]}>
      <View style={[styles.inner, !wide && styles.innerNarrow]}>
        {logo}

        <View style={[styles.nav, !wide && styles.navNarrow]}>
          {MENU.map((item, i) => {
            if (!item) return <View key={i} style={styles.divider} />;
            const active = item.group.includes(route.name);
            const { Icon } = item;
            return (
              <Pressable
                key={item.route}
                onPress={() => navigation.navigate(item.route)}
                style={(state: any) => [
                  styles.item,
                  state.hovered && styles.itemHover,
                  active && styles.itemActive,
                ]}
              >
                {(state: any) => {
                  const color = active ? colors.accent : state.hovered ? colors.text : colors.text2;
                  return (
                    <>
                      <Icon size={15} color={color} />
                      <Text style={[styles.itemText, { color }]}>{item.label}</Text>
                    </>
                  );
                }}
              </Pressable>
            );
          })}
          <View style={styles.divider} />
          <Pressable
            onPress={logout}
            accessibilityRole="button"
            style={(state: any) => [styles.item, state.hovered && styles.itemHover]}
          >
            <LogOut size={15} color={colors.danger} />
            <Text style={[styles.itemText, { color: colors.danger }]}>Sair</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  topbar: {
    height: 64,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderColor: colors.border,
    zIndex: 100,
  },
  topbarNarrow: {
    height: 'auto',
  },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  innerMobile: {
    justifyContent: 'flex-start',
    gap: 12,
    paddingHorizontal: 16,
  },
  menuBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: colors.surface2,
  },
  innerNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoMark: {
    width: 30,
    height: 30,
    borderRadius: 9,
  },
  logoText: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.6,
    color: colors.accent,
  },
  logoCare: {
    color: colors.coral,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  navNarrow: {
    alignSelf: 'stretch',
  },
  divider: {
    width: 1,
    height: 22,
    backgroundColor: colors.border,
    marginHorizontal: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  itemHover: {
    backgroundColor: colors.surface2,
  },
  itemActive: {
    backgroundColor: colors.accentSoft,
  },
  itemText: {
    fontFamily: fonts.medium,
    fontSize: 14,
  },
});

export default TopBar;
