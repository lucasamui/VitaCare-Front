import { DrawerScreenProps } from '@react-navigation/drawer';
import React, { useEffect, useState } from 'react';
import CidSelector from '../components/CidSelector';
import DateInput from '../components/DateInput';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, isValidDateTime, readJson, toDateTimeInput } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Cid } from './CidsScreen';
import { Doctor } from './DoctorsScreen';
import { Patient } from './PatientsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'EditConsult'>;

const EditConsultScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { consult } = route.params;

  const [patient, setPatient] = useState(String(consult.patient));
  const [doctor, setDoctor] = useState(String(consult.doctor));
  const [appointmentDate, setAppointmentDate] = useState(toDateTimeInput(consult.appointment_date));
  const [status, setStatus] = useState(consult.status);
  const [cid, setCid] = useState<number[]>(consult.cid ?? []);
  const [anamnesis, setAnamnesis] = useState(consult.anamnesis);
  const [saving, setSaving] = useState(false);

  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [cids, setCids] = useState<Cid[]>([]);

  useEffect(() => {
    setPatient(String(consult.patient));
    setDoctor(String(consult.doctor));
    setAppointmentDate(toDateTimeInput(consult.appointment_date));
    setStatus(consult.status);
    setCid(consult.cid ?? []);
    setAnamnesis(consult.anamnesis);
  }, [consult]);

  // carrega pacientes, médicos e CIDs para os campos de seleção
  useEffect(() => {
    const load = async () => {
      try {
        const [rp, rd, rc] = await Promise.all([
          apiFetch(API_URL + 'patients/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'doctors/', { headers: AUTH_HEADERS }),
          apiFetch(API_URL + 'cids/', { headers: AUTH_HEADERS }),
        ]);
        setPatients(await readJson(rp));
        setDoctors(await readJson(rd));
        setCids(await readJson(rc));
      } catch {
        show('Erro ao carregar dados.', 'error');
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (saving) return;
    if (!patient || !doctor || !isValidDateTime(appointmentDate)) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(`${API_URL}consults/${consult.id}/`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient: Number(patient),
          doctor: Number(doctor),
          appointment_date: appointmentDate,
          status,
          cid,
          anamnesis,
        }),
      });
      if (!res.ok) throw new Error();
      show('Consulta atualizada com sucesso.');
      navigation.navigate('Consults');
    } catch {
      show('Erro ao salvar consulta.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Editar Consulta" subtitle="Agendamento e registro de consulta">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Consults')} />
      </PageHeader>
      <FormCard>
        <Grid>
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
          <Field label="Data/Hora">
            <DateInput value={appointmentDate} onChange={setAppointmentDate} mode="datetime" />
          </Field>
          <Field label="Status">
            <Select selectedValue={status} onValueChange={setStatus} style={styles.select}>
              <Select.Item label="Agendada" value="AG" />
              <Select.Item label="Em Atendimento" value="AT" />
              <Select.Item label="Concluída" value="CO" />
              <Select.Item label="Cancelada" value="CA" />
            </Select>
          </Field>
          <Field label="CIDs" full>
            <CidSelector cids={cids} selected={cid} onChange={setCid} />
          </Field>
          <Field label="Anamnese" full>
            <Input value={anamnesis} onChangeText={setAnamnesis} multiline />
          </Field>
        </Grid>
        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Consults')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default EditConsultScreen;
