import { DrawerScreenProps } from '@react-navigation/drawer';
import React, { useEffect, useState } from 'react';
import DateInput from '../components/DateInput';
import SectionTitle from '../components/SectionTitle';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, isValidDate, isValidEmail, maskContact, maskCpf, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { MedicalHistory } from './MedicalHistoriesScreen';

type Props = DrawerScreenProps<DrawerParamList, 'EditPatient'>;

const EditPatientScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { patient } = route.params;

  const [name, setName] = useState(patient.name);
  const [cpf, setCpf] = useState(patient.cpf);
  const [birthDate, setBirthDate] = useState(patient.birth_date);
  const [sex, setSex] = useState(patient.sex);
  const [email, setEmail] = useState(patient.email);
  const [emergencyContact, setEmergencyContact] = useState(patient.emergency_contact);
  const [healthInsurance, setHealthInsurance] = useState(patient.health_insurance);
  const [allergies, setAllergies] = useState<number | null>(patient.allergies);
  const [histories, setHistories] = useState<MedicalHistory[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(patient.name);
    setCpf(patient.cpf);
    setBirthDate(patient.birth_date);
    setSex(patient.sex);
    setEmail(patient.email);
    setEmergencyContact(patient.emergency_contact);
    setHealthInsurance(patient.health_insurance);
    setAllergies(patient.allergies);
  }, [patient]);

  // carrega os históricos para o campo "Histórico Médico"
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch(API_URL + 'medicalhistories/', { headers: AUTH_HEADERS });
        setHistories(await readJson(res));
      } catch {
        show('Erro ao carregar dados.', 'error');
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim() || !cpf.trim() || !isValidDate(birthDate) || !sex || !isValidEmail(email)) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(`${API_URL}patients/${patient.id}/`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          cpf,
          birth_date: birthDate,
          sex,
          email,
          emergency_contact: emergencyContact,
          health_insurance: healthInsurance,
          allergies,
        }),
      });
      if (!res.ok) throw new Error();
      show('Paciente atualizado com sucesso.');
      navigation.navigate('Patients');
    } catch {
      show('Erro ao salvar paciente.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Editar Paciente" subtitle="Cadastro de paciente">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Patients')} />
      </PageHeader>
      <FormCard>
        <SectionTitle title="Dados Pessoais" />
        <Grid>
          <Field label="Nome">
            <Input value={name} onChangeText={setName} />
          </Field>
          <Field label="CPF">
            <Input value={cpf} onChangeText={(v) => setCpf(maskCpf(v))} keyboardType="number-pad" maxLength={14} placeholder="000.000.000-00" />
          </Field>
          <Field label="Data de Nascimento">
            <DateInput value={birthDate} onChange={setBirthDate} />
          </Field>
          <Field label="Sexo">
            <Select selectedValue={sex} onValueChange={setSex} style={styles.select}>
              <Select.Item label="" value="" />
              <Select.Item label="Masculino" value="M" />
              <Select.Item label="Feminino" value="F" />
              <Select.Item label="Outro" value="O" />
            </Select>
          </Field>
          <Field label="E-mail" full>
            <Input value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </Field>
        </Grid>

        <SectionTitle title="Dados do Paciente" top={24} />
        <Grid>
          <Field label="Contato de Emergência">
            <Input
              value={emergencyContact}
              onChangeText={(v) => setEmergencyContact(maskContact(v))}
              placeholder="Nome (11) 98765-4321"
            />
          </Field>
          <Field label="Convênio">
            <Input value={healthInsurance} onChangeText={setHealthInsurance} />
          </Field>
          <Field label="Histórico Médico" full>
            <Select
              selectedValue={allergies ?? ''}
              onValueChange={(value) => setAllergies(value === '' ? null : Number(value))}
              style={styles.select}
            >
              <Select.Item label="---------" value="" />
              {histories.map(h => (
                <Select.Item key={h.id} label={h.patient_name} value={h.id} />
              ))}
            </Select>
          </Field>
        </Grid>

        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Patients')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default EditPatientScreen;
