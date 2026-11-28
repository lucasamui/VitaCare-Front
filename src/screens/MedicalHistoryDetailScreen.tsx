import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import { Button, Field, FieldValue, FormCard, Grid, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { MedicalHistory } from './MedicalHistoriesScreen';

type Props = DrawerScreenProps<DrawerParamList, 'MedicalHistoryDetail'>;

const MedicalHistoryDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [history, setHistory] = useState<MedicalHistory | null>(null);

  // carrega o histórico pelo id recebido da lista
  useFocusEffect(
    useCallback(() => {
      setHistory(null);
      const load = async () => {
        try {
          const res = await apiFetch(`${API_URL}medicalhistories/${route.params.history.id}/`, { headers: AUTH_HEADERS });
          if (!res.ok) throw new Error();
          setHistory(await readJson(res));
        } catch {
          show('Erro ao carregar histórico.', 'error');
        }
      };
      load();
    }, [route.params.history.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este histórico?');
    if (!ok || !history) return;
    try {
      const res = await apiFetch(`${API_URL}medicalhistories/${history.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Histórico excluído com sucesso.');
      navigation.navigate('MedicalHistories');
    } catch {
      show('Erro ao excluir histórico.', 'error');
    }
  };

  if (!history) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={`Histórico #${history.id}`} subtitle={history.patient_name}>
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('MedicalHistories')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditMedicalHistory', { history })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados do Histórico" />
        <Grid>
          <Field label="Nome do Paciente" full><FieldValue>{history.patient_name}</FieldValue></Field>
          <Field label="Alergias" full><FieldValue>{history.allergies}</FieldValue></Field>
          <Field label="Histórico Familiar" full><FieldValue>{history.family_history}</FieldValue></Field>
        </Grid>
      </FormCard>
    </Page>
  );
};

export default MedicalHistoryDetailScreen;
