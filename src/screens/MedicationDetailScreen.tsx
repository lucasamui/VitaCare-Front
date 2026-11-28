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
import { Medication } from './MedicationsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'MedicationDetail'>;

const MedicationDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [medication, setMedication] = useState<Medication | null>(null);

  // carrega o medicamento pelo id recebido da lista
  useFocusEffect(
    useCallback(() => {
      setMedication(null);
      const load = async () => {
        try {
          const res = await apiFetch(`${API_URL}medications/${route.params.medication.id}/`, { headers: AUTH_HEADERS });
          if (!res.ok) throw new Error();
          setMedication(await readJson(res));
        } catch {
          show('Erro ao carregar medicamento.', 'error');
        }
      };
      load();
    }, [route.params.medication.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este medicamento?');
    if (!ok || !medication) return;
    try {
      const res = await apiFetch(`${API_URL}medications/${medication.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Medicamento excluído com sucesso.');
      navigation.navigate('Medications');
    } catch {
      show('Erro ao excluir medicamento.', 'error');
    }
  };

  if (!medication) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={medication.medication} subtitle={medication.brand}>
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Medications')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditMedication', { medication })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados do Medicamento" />
        <Grid>
          <Field label="Medicamento"><FieldValue>{medication.medication}</FieldValue></Field>
          <Field label="Marca"><FieldValue>{medication.brand}</FieldValue></Field>
        </Grid>
      </FormCard>
    </Page>
  );
};

export default MedicationDetailScreen;
