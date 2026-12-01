import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import React from 'react';
import CustomDrawerContent from '../components/CustomDrawerContent';
import TopBar from '../components/TopBar';
import { useMobile } from '../components/ui';
import { fonts } from '../styles';
import CidDetailScreen from '../screens/CidDetailScreen';
import ExamDetailScreen from '../screens/ExamDetailScreen';
import MedicalHistoryDetailScreen from '../screens/MedicalHistoryDetailScreen';
import MedicationDetailScreen from '../screens/MedicationDetailScreen';
import CidsScreen, { Cid } from '../screens/CidsScreen';
import ConsultDetailScreen from '../screens/ConsultDetailScreen';
import ConsultsScreen, { Consult } from '../screens/ConsultsScreen';
import CreateConsultScreen from '../screens/CreateConsultScreen';
import CreateExamScreen from '../screens/CreateExamScreen';
import EditConsultScreen from '../screens/EditConsultScreen';
import EditExamScreen from '../screens/EditExamScreen';
import CreateCidScreen from '../screens/CreateCidScreen';
import CreateMedicalHistoryScreen from '../screens/CreateMedicalHistoryScreen';
import CreateMedicationScreen from '../screens/CreateMedicationScreen';
import CreateDoctorScreen from '../screens/CreateDoctorScreen';
import CreatePatientScreen from '../screens/CreatePatientScreen';
import DoctorDetailScreen from '../screens/DoctorDetailScreen';
import DoctorsScreen, { Doctor } from '../screens/DoctorsScreen';
import EditCidScreen from '../screens/EditCidScreen';
import EditDoctorScreen from '../screens/EditDoctorScreen';
import EditPatientScreen from '../screens/EditPatientScreen';
import PatientDetailScreen from '../screens/PatientDetailScreen';
import EditMedicalHistoryScreen from '../screens/EditMedicalHistoryScreen';
import EditMedicationScreen from '../screens/EditMedicationScreen';
import ExamsScreen, { Exam } from '../screens/ExamsScreen';
import HomeScreen from '../screens/HomeScreen';
import MedicalHistoriesScreen, { MedicalHistory } from '../screens/MedicalHistoriesScreen';
import MedicationsScreen, { Medication } from '../screens/MedicationsScreen';
import PatientsScreen, { Patient } from '../screens/PatientsScreen';
import CreatePrescriptionScreen from '../screens/CreatePrescriptionScreen';
import EditPrescriptionScreen from '../screens/EditPrescriptionScreen';
import PrescriptionDetailScreen from '../screens/PrescriptionDetailScreen';
import PrescriptionsScreen, { Prescription } from '../screens/PrescriptionsScreen';


export type DrawerParamList = {
  Home: undefined;
  Consults: undefined;
  CreateConsult: undefined;
  EditConsult: { consult: Consult };
  ConsultDetail: { consult: Consult };
  Exams: undefined;
  CreateExam: undefined;
  EditExam: { exam: Exam };
  ExamDetail: { exam: Exam };
  Prescriptions: undefined;
  CreatePrescription: undefined;
  EditPrescription: { prescription: Prescription };
  PrescriptionDetail: { prescription: Prescription };
  Patients: undefined;
  CreatePatient: undefined;
  EditPatient: { patient: Patient };
  PatientDetail: { patient: Patient };
  Doctors: undefined;
  CreateDoctor: undefined;
  EditDoctor: { doctor: Doctor };
  DoctorDetail: { doctor: Doctor };
  Cids: undefined;
  CreateCid: undefined;
  EditCid: { cid: Cid };
  CidDetail: { cid: Cid };
  Medications: undefined;
  CreateMedication: undefined;
  EditMedication: { medication: Medication };
  MedicationDetail: { medication: Medication };
  MedicalHistories: undefined;
  CreateMedicalHistory: undefined;
  EditMedicalHistory: { history: MedicalHistory };
  MedicalHistoryDetail: { history: MedicalHistory };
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
        name="Consults"
        component={ConsultsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
          title: 'Consultas',
        }}
      />
      <Drawer.Screen
        name="CreateConsult"
        component={CreateConsultScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Nova consulta' }}
      />
      <Drawer.Screen
        name="EditConsult"
        component={EditConsultScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar consulta' }}
      />
      <Drawer.Screen
        name="ConsultDetail"
        component={ConsultDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Consulta' }}
      />
      <Drawer.Screen
        name="Exams"
        component={ExamsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="flask-outline" size={size} color={color} />,
          title: 'Exames',
        }}
      />
      <Drawer.Screen
        name="CreateExam"
        component={CreateExamScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo exame' }}
      />
      <Drawer.Screen
        name="EditExam"
        component={EditExamScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar exame' }}
      />
      <Drawer.Screen
        name="ExamDetail"
        component={ExamDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Exame' }}
      />
      <Drawer.Screen
        name="Prescriptions"
        component={PrescriptionsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
          title: 'Receitas',
        }}
      />
      <Drawer.Screen
        name="CreatePrescription"
        component={CreatePrescriptionScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Nova receita' }}
      />
      <Drawer.Screen
        name="EditPrescription"
        component={EditPrescriptionScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar receita' }}
      />
      <Drawer.Screen
        name="PrescriptionDetail"
        component={PrescriptionDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Receita' }}
      />
      <Drawer.Screen
        name="Patients"
        component={PatientsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
          title: 'Pacientes',
        }}
      />
      <Drawer.Screen
        name="CreatePatient"
        component={CreatePatientScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo paciente' }}
      />
      <Drawer.Screen
        name="EditPatient"
        component={EditPatientScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar paciente' }}
      />
      <Drawer.Screen
        name="PatientDetail"
        component={PatientDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Ficha do paciente' }}
      />
      <Drawer.Screen
        name="Doctors"
        component={DoctorsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="medkit-outline" size={size} color={color} />,
          title: 'Médicos',
        }}
      />
      <Drawer.Screen
        name="CreateDoctor"
        component={CreateDoctorScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo médico' }}
      />
      <Drawer.Screen
        name="EditDoctor"
        component={EditDoctorScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar médico' }}
      />
      <Drawer.Screen
        name="DoctorDetail"
        component={DoctorDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Ficha do médico' }}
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
      <Drawer.Screen
        name="Medications"
        component={MedicationsScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="eyedrop-outline" size={size} color={color} />,
          title: 'Medicamentos',
        }}
      />
      <Drawer.Screen
        name="CreateMedication"
        component={CreateMedicationScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo medicamento' }}
      />
      <Drawer.Screen
        name="EditMedication"
        component={EditMedicationScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar medicamento' }}
      />
      <Drawer.Screen
        name="MedicationDetail"
        component={MedicationDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Medicamento' }}
      />
      <Drawer.Screen
        name="MedicalHistories"
        component={MedicalHistoriesScreen}
        options={{
          drawerIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color} />,
          title: 'Históricos',
        }}
      />
      <Drawer.Screen
        name="CreateMedicalHistory"
        component={CreateMedicalHistoryScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Novo histórico' }}
      />
      <Drawer.Screen
        name="EditMedicalHistory"
        component={EditMedicalHistoryScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Editar histórico' }}
      />
      <Drawer.Screen
        name="MedicalHistoryDetail"
        component={MedicalHistoryDetailScreen}
        options={{ drawerItemStyle: { display: 'none' }, title: 'Histórico' }}
      />
    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
