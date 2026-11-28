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
import { Doctor } from './DoctorsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'DoctorDetail'>;

const DoctorDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [doctor, setDoctor] = useState<Doctor | null>(null);

  // busca os dados atualizados do médico sempre que a tela abre
  useFocusEffect(
    useCallback(() => {
      setDoctor(null);
      const load = async () => {
        try {
          const res = await apiFetch(`${API_URL}doctors/${route.params.doctor.id}/`, { headers: AUTH_HEADERS });
          if (!res.ok) throw new Error();
          setDoctor(await readJson(res));
        } catch {
          show('Erro ao carregar médico.', 'error');
        }
      };
      load();
    }, [route.params.doctor.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este médico?');
    if (!ok || !doctor) return;
    try {
      const res = await apiFetch(`${API_URL}doctors/${doctor.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Médico excluído com sucesso.');
      navigation.navigate('Doctors');
    } catch {
      show('Erro ao excluir médico.', 'error');
    }
  };

  if (!doctor) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={doctor.name} subtitle="Ficha do médico">
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Doctors')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditDoctor', { doctor })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados Pessoais" />
        <Grid>
          <Field label="Nome"><FieldValue>{doctor.name}</FieldValue></Field>
          <Field label="CPF"><FieldValue>{doctor.cpf}</FieldValue></Field>
          <Field label="Data de Nascimento"><FieldValue>{formatDate(doctor.birth_date)}</FieldValue></Field>
          <Field label="Sexo"><FieldValue>{SEX_LABELS[doctor.sex] ?? doctor.sex}</FieldValue></Field>
          <Field label="E-mail" full><FieldValue>{doctor.email}</FieldValue></Field>
        </Grid>

        <SectionTitle title="Dados Profissionais" top={24} />
        <Grid>
          <Field label="CRM"><FieldValue>{doctor.crm}</FieldValue></Field>
          <Field label="Especialidade"><FieldValue>{doctor.specialty}</FieldValue></Field>
        </Grid>
      </FormCard>
    </Page>
  );
};

export default DoctorDetailScreen;
