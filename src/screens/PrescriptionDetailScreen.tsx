import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import {
  Button, Column, Field, FieldValue, FormCard, Grid, Page, PageHeader, TableCard, TableHead, TableRow, Td,
} from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDate, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Medication } from './MedicationsScreen';
import { Prescription, PrescriptionItem } from './PrescriptionsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'PrescriptionDetail'>;

const COLUMNS: Column[] = [
  { label: 'Medicamento', flex: 2.4 },
  { label: 'Quantidade', flex: 1 },
  { label: 'Dosagem', flex: 1 },
  { label: 'Frequência', flex: 1 },
  { label: 'Duração', flex: 1 },
];

const PrescriptionDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [prescription, setPrescription] = useState<Prescription | null>(null);
  const [items, setItems] = useState<PrescriptionItem[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);

  // carrega a receita, os itens e os medicamentos ao mesmo tempo
  useFocusEffect(
    useCallback(() => {
      setPrescription(null);
      const id = route.params.prescription.id;
      const load = async () => {
        try {
          const [rp, ri, rm] = await Promise.all([
            apiFetch(`${API_URL}prescriptions/${id}/`, { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'prescriptionitems/', { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'medications/', { headers: AUTH_HEADERS }),
          ]);
          if (!rp.ok) throw new Error();
          setPrescription(await readJson(rp));
          const allItems: PrescriptionItem[] = await readJson(ri);
          setItems(allItems.filter(i => i.prescription === id));
          setMedications(await readJson(rm));
        } catch {
          show('Erro ao carregar receita.', 'error');
        }
      };
      load();
    }, [route.params.prescription.id])
  );

  const getMedName = (medId: number) => {
    const m = medications.find(m => m.id === medId);
    return m ? `${m.medication} - ${m.brand}` : String(medId);
  };

  const handleDelete = async () => {
    const ok = await confirm('Excluir esta receita?');
    if (!ok || !prescription) return;
    try {
      const res = await apiFetch(`${API_URL}prescriptions/${prescription.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('Receita excluída com sucesso.');
      navigation.navigate('Prescriptions');
    } catch {
      show('Erro ao excluir receita.', 'error');
    }
  };

  if (!prescription) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={`Receita #${prescription.id}`} subtitle={`Emitida em ${formatDate(prescription.issue_date)}`}>
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Prescriptions')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditPrescription', { prescription })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados da Receita" />
        <Grid>
          <Field label="Paciente"><FieldValue>{prescription.patient_name}</FieldValue></Field>
          <Field label="Médico"><FieldValue>{prescription.doctor_name}</FieldValue></Field>
          <Field label="Consulta"><FieldValue>Consulta #{prescription.consult}</FieldValue></Field>
          <Field label="Data de Emissão"><FieldValue>{formatDate(prescription.issue_date)}</FieldValue></Field>
          {!!prescription.instructions && (
            <Field label="Instruções" full><FieldValue>{prescription.instructions}</FieldValue></Field>
          )}
        </Grid>

        {items.length > 0 && (
          <>
            <SectionTitle title="Medicamentos" top={24} />
            <TableCard>
              <TableHead columns={COLUMNS} />
              {items.map((item, i) => (
                <TableRow key={item.id} columns={COLUMNS} index={i} last={i === items.length - 1}>
                  <Td flex={2.4}><Text style={styles.text}>{getMedName(item.medication)}</Text></Td>
                  <Td flex={1}><Text style={styles.muted}>{item.quantity}</Text></Td>
                  <Td flex={1}><Text style={styles.muted}>{item.dosage}</Text></Td>
                  <Td flex={1}><Text style={styles.muted}>{item.frequency}</Text></Td>
                  <Td flex={1}><Text style={styles.muted}>{item.duration}</Text></Td>
                </TableRow>
              ))}
            </TableCard>
          </>
        )}
      </FormCard>
    </Page>
  );
};

export default PrescriptionDetailScreen;
