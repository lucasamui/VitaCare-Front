import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import { Button, Field, FieldValue, FormCard, Grid, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDateTime, readJson, STATUS_LABELS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Cid } from './CidsScreen';
import { Consult } from './ConsultsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'ConsultDetail'>;

const ConsultDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [consult, setConsult] = useState<Consult | null>(null);
  const [allCids, setAllCids] = useState<Cid[]>([]);

  // carrega a consulta e os CIDs ao mesmo tempo para cruzar depois
  useFocusEffect(
    useCallback(() => {
      setConsult(null);
      const load = async () => {
        try {
          const [rc, rcids] = await Promise.all([
            apiFetch(`${API_URL}consults/${route.params.consult.id}/`, { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'cids/', { headers: AUTH_HEADERS }),
          ]);
          if (!rc.ok) throw new Error();
          setConsult(await readJson(rc));
          setAllCids(await readJson(rcids));
        } catch {
          show('Erro ao carregar consulta.', 'error');
        }
      };
      load();
    }, [route.params.consult.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir esta consulta?');
    if (!ok || !consult) return;
    try {
      const res = await apiFetch(`${API_URL}consults/${consult.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Consulta excluída com sucesso.');
      navigation.navigate('Consults');
    } catch {
      show('Erro ao excluir consulta.', 'error');
    }
  };

  if (!consult) return <Page>{null}</Page>;

  // só os CIDs ligados a esta consulta
  const selectedCids = allCids.filter(c => consult.cid?.includes(c.id));

  return (
    <Page>
      <PageHeader title={`Consulta #${consult.id}`} subtitle={STATUS_LABELS[consult.status]}>
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Consults')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditConsult', { consult })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados da Consulta" />
        <Grid>
          <Field label="Paciente"><FieldValue>{consult.patient_name}</FieldValue></Field>
          <Field label="Médico"><FieldValue>{consult.doctor_name}</FieldValue></Field>
          <Field label="Data/Hora"><FieldValue>{formatDateTime(consult.appointment_date)}</FieldValue></Field>
          <Field label="Status"><FieldValue>{STATUS_LABELS[consult.status]}</FieldValue></Field>
          {selectedCids.length > 0 && (
            <Field label="CIDs" full>
              <FieldValue>{selectedCids.map(c => `${c.name} - ${c.description}`).join(', ')}</FieldValue>
            </Field>
          )}
          {!!consult.anamnesis && (
            <Field label="Anamnese" full><FieldValue>{consult.anamnesis}</FieldValue></Field>
          )}
        </Grid>
      </FormCard>
    </Page>
  );
};

export default ConsultDetailScreen;
