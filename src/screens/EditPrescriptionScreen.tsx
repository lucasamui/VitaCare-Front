import { DrawerScreenProps } from '@react-navigation/drawer';
import React, { useEffect, useState } from 'react';
import PrescriptionItems, { ItemForm, itemsValid, newItem, saveItems } from '../components/PrescriptionItems';
import SectionTitle from '../components/SectionTitle';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Consult } from './ConsultsScreen';
import { Doctor } from './DoctorsScreen';
import { Medication } from './MedicationsScreen';
import { Patient } from './PatientsScreen';
import { PrescriptionItem } from './PrescriptionsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'EditPrescription'>;

const EditPrescriptionScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { prescription } = route.params;

  const [consult, setConsult] = useState(String(prescription.consult));
  const [patient, setPatient] = useState(String(prescription.patient));
  const [doctor, setDoctor] = useState(String(prescription.doctor));
  const [instructions, setInstructions] = useState(prescription.instructions);
  const [items, setItems] = useState<ItemForm[]>([]);
  const [saving, setSaving] = useState(false);

  const [consults, setConsults] = useState<Consult[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);

  useEffect(() => {
    setConsult(String(prescription.consult));
    setPatient(String(prescription.patient));
    setDoctor(String(prescription.doctor));
    setInstructions(prescription.instructions);
  }, [prescription]);

  // carrega as listas dos campos e os itens já salvos desta receita
  useEffect(() => {
    const load = async () => {
      try {
        const [rc, rp, rd, rm, ri] = await Promise.all([
          apiFetch(API_URL + 'consults/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'patients/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'doctors/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'medications/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'prescriptionitems/', { headers: AUTH_HEADERS }),
        ]);
        setConsults(await readJson(rc));
        setPatients(await readJson(rp));
        setDoctors(await readJson(rd));
        setMedications(await readJson(rm));
        const allItems: PrescriptionItem[] = await readJson(ri);
        const existing = allItems
          .filter(i => i.prescription === prescription.id)
          .map(i => ({ ...i, toDelete: false }));
        setItems(existing.length ? existing : [newItem()]);
      } catch {
        show('Erro ao carregar dados.', 'error');
      }
    };
    load();
  }, [prescription]);

  const handleSave = async () => {
    if (saving) return;
    if (!consult || !patient || !doctor || !itemsValid(items)) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(`${API_URL}prescriptions/${prescription.id}/`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consult: Number(consult),
          patient: Number(patient),
          doctor: Number(doctor),
          instructions,
        }),
      });
      if (!res.ok) throw new Error();
      await saveItems(prescription.id, items);
      show('Receita atualizada com sucesso.');
      navigation.navigate('Prescriptions');
    } catch {
      show('Erro ao salvar receita.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Editar Receita" subtitle="Emissão de receita médica">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Prescriptions')} />
      </PageHeader>
      <FormCard>
        <Grid>
          <Field label="Consulta" full>
            <Select selectedValue={consult} onValueChange={(v) => setConsult(String(v))} style={styles.select}>
              <Select.Item label="---------" value="" />
              {consults.map(c => (
                <Select.Item key={c.id} label={`Consulta #${c.id}`} value={String(c.id)} />
              ))}
            </Select>
          </Field>
          <Field label="Paciente">
            <Select selectedValue={patient} onValueChange={(v) => setPatient(String(v))} style={styles.select}>
              <Select.Item label="---------" value="" />
              {patients.map(p => (
                <Select.Item key={p.id} label={p.name} value={String(p.id)} />
              ))}
            </Select>
          </Field>
          <Field label="Médico">
            <Select selectedValue={doctor} onValueChange={(v) => setDoctor(String(v))} style={styles.select}>
              <Select.Item label="---------" value="" />
              {doctors.map(d => (
                <Select.Item key={d.id} label={d.name} value={String(d.id)} />
              ))}
            </Select>
          </Field>
          <Field label="Instruções" full>
            <Input value={instructions} onChangeText={setInstructions} multiline />
          </Field>
        </Grid>

        <SectionTitle title="Itens da Receita" top={28} />
        <PrescriptionItems items={items} medications={medications} onChange={setItems} />

        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Prescriptions')} />
          <Button variant="primary" title="Salvar Receita" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default EditPrescriptionScreen;
