import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import { Button, Field, FieldValue, FormCard, Grid, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDate, readJson, SEX_LABELS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { MedicalHistory } from './MedicalHistoriesScreen';
import { Patient } from './PatientsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'PatientDetail'>;

const PatientDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [history, setHistory] = useState<MedicalHistory | null>(null);

  // busca o paciente e o histórico médico dele sempre que a tela abre
  useFocusEffect(
    useCallback(() => {
      setPatient(null);
      setHistory(null);
      const load = async () => {
        try {
          const res = await apiFetch(`${API_URL}patients/${route.params.patient.id}/`, { headers: AUTH_HEADERS });
          if (!res.ok) throw new Error();
          const data: Patient = await readJson(res);
          setPatient(data);
          if (data.allergies) {
            const h = await apiFetch(`${API_URL}medicalhistories/${data.allergies}/`, { headers: AUTH_HEADERS });
            if (h.ok) setHistory(await h.json());
          }
        } catch {
          show('Erro ao carregar paciente.', 'error');
        }
      };
      load();
    }, [route.params.patient.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este paciente?');
    if (!ok || !patient) return;
    try {
      const res = await apiFetch(`${API_URL}patients/${patient.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Paciente excluído com sucesso.');
      navigation.navigate('Patients');
    } catch {
      show('Erro ao excluir paciente.', 'error');
    }
  };

  if (!patient) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={patient.name} subtitle="Ficha do paciente">
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Patients')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditPatient', { patient })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados Pessoais" />
        <Grid>
          <Field label="Nome"><FieldValue>{patient.name}</FieldValue></Field>
          <Field label="CPF"><FieldValue>{patient.cpf}</FieldValue></Field>
          <Field label="Data de Nascimento"><FieldValue>{formatDate(patient.birth_date)}</FieldValue></Field>
          <Field label="Sexo"><FieldValue>{SEX_LABELS[patient.sex] ?? patient.sex}</FieldValue></Field>
          <Field label="E-mail" full><FieldValue>{patient.email}</FieldValue></Field>
        </Grid>

        <SectionTitle title="Dados do Paciente" top={24} />
        <Grid>
          <Field label="Contato de Emergência"><FieldValue>{patient.emergency_contact || '-'}</FieldValue></Field>
          <Field label="Convênio"><FieldValue>{patient.health_insurance || '-'}</FieldValue></Field>
        </Grid>

        {history && (
          <>
            <SectionTitle title="Histórico Médico" top={24} />
            <Grid>
              <Field label="Alergias" full><FieldValue>{history.allergies || '-'}</FieldValue></Field>
              <Field label="Histórico Familiar" full><FieldValue>{history.family_history || '-'}</FieldValue></Field>
            </Grid>
          </>
        )}
      </FormCard>
    </Page>
  );
};

export default PatientDetailScreen;
