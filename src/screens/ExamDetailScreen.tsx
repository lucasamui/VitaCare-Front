import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import { Button, Field, FieldValue, FormCard, Grid, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDate, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Consult } from './ConsultsScreen';
import { Exam, EXAM_STATUS } from './ExamsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'ExamDetail'>;

const ExamDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [exam, setExam] = useState<Exam | null>(null);
  const [consult, setConsult] = useState<Consult | null>(null);

  // carrega o exame e depois a consulta dele (para mostrar paciente e médico)
  useFocusEffect(
    useCallback(() => {
      setExam(null);
      setConsult(null);
      const load = async () => {
        try {
          const re = await apiFetch(`${API_URL}exams/${route.params.exam.id}/`, { headers: AUTH_HEADERS });
          if (!re.ok) throw new Error();
          const data: Exam = await readJson(re);
          setExam(data);
          const rc = await apiFetch(`${API_URL}consults/${data.consult}/`, { headers: AUTH_HEADERS });
          if (rc.ok) setConsult(await rc.json());
        } catch {
          show('Erro ao carregar exame.', 'error');
        }
      };
      load();
    }, [route.params.exam.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este exame?');
    if (!ok || !exam) return;
    try {
      const res = await apiFetch(`${API_URL}exams/${exam.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Exame excluído com sucesso.');
      navigation.navigate('Exams');
    } catch {
      show('Erro ao excluir exame.', 'error');
    }
  };

  if (!exam) return <Page>{null}</Page>;

  const statusLabel = EXAM_STATUS.find(o => o.value === exam.status)?.label ?? exam.status;

  return (
    <Page>
      <PageHeader title={`Exame #${exam.id}`} subtitle={statusLabel}>
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Exams')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditExam', { exam })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados do Exame" />
        <Grid>
          <Field label="Tipo de Exame" full><FieldValue>{exam.exam_type}</FieldValue></Field>
          <Field label="Consulta"><FieldValue>Consulta #{exam.consult}</FieldValue></Field>
          <Field label="Status"><FieldValue>{statusLabel}</FieldValue></Field>
          {consult && (
            <>
              <Field label="Paciente"><FieldValue>{consult.patient_name}</FieldValue></Field>
              <Field label="Médico"><FieldValue>{consult.doctor_name}</FieldValue></Field>
            </>
          )}
          <Field label="Data de Solicitação"><FieldValue>{formatDate(exam.request_date)}</FieldValue></Field>
        </Grid>
      </FormCard>
    </Page>
  );
};

export default ExamDetailScreen;
