import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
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

type Props = DrawerScreenProps<DrawerParamList, 'CreatePrescription'>;

const CreatePrescriptionScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [consult, setConsult] = useState('');
  const [patient, setPatient] = useState('');
  const [doctor, setDoctor] = useState('');
  const [instructions, setInstructions] = useState('');
  const [items, setItems] = useState<ItemForm[]>([newItem()]);
  const [saving, setSaving] = useState(false);

  const [consults, setConsults] = useState<Consult[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);

  // limpa o formulário e carrega consultas, pacientes, médicos e medicamentos
  useFocusEffect(
    useCallback(() => {
      setConsult('');
      setPatient('');
      setDoctor('');
      setInstructions('');
      setItems([newItem()]);
      const load = async () => {
        try {
          const [rc, rp, rd, rm] = await Promise.all([
            apiFetch(API_URL + 'consults/', { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'patients/', { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'doctors/', { headers: AUTH_HEADERS }),
            apiFetch(API_URL + 'medications/', { headers: AUTH_HEADERS }),
          ]);
          setConsults(await readJson(rc));
          setPatients(await readJson(rp));
          setDoctors(await readJson(rd));
          setMedications(await readJson(rm));
        } catch {
          show('Erro ao carregar dados.', 'error');
        }
      };
      load();
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!consult || !patient || !doctor || !itemsValid(items)) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      // 1º cria a receita
      const res = await apiFetch(API_URL + 'prescriptions/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consult: Number(consult),
          patient: Number(patient),
          doctor: Number(doctor),
          instructions,
        }),
      });
      if (!res.ok) throw new Error();
      const prescription = await readJson(res);

      // 2º salva os itens ligados a ela
      await saveItems(prescription.id, items);
      show('Receita criada com sucesso.');
      navigation.navigate('Prescriptions');
    } catch {
      show('Erro ao salvar receita.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Nova Receita" subtitle="Emissão de receita médica">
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

export default CreatePrescriptionScreen;
