import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import DateInput from '../components/DateInput';
import SectionTitle from '../components/SectionTitle';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, isValidDate, isValidEmail, maskContact, maskCpf, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreatePatient'>;

const CreatePatientScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('');
  const [email, setEmail] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [healthInsurance, setHealthInsurance] = useState('');
  const [allergies, setAllergies] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setName('');
      setCpf('');
      setBirthDate('');
      setSex('');
      setEmail('');
      setEmergencyContact('');
      setHealthInsurance('');
      setAllergies('');
      setFamilyHistory('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim() || !cpf.trim() || !isValidDate(birthDate) || !sex || !isValidEmail(email)) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      // 1º cria o histórico médico do paciente
      const historyRes = await apiFetch(API_URL + 'medicalhistories/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_name: name, allergies, family_history: familyHistory }),
      });
      if (!historyRes.ok) throw new Error();
      const history = await readJson(historyRes);

      // 2º cria o paciente ligado a esse histórico
      const res = await apiFetch(API_URL + 'patients/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          cpf,
          birth_date: birthDate,
          sex,
          email,
          emergency_contact: emergencyContact,
          health_insurance: healthInsurance,
          allergies: history.id,
        }),
      });
      if (!res.ok) throw new Error();
      show('Paciente cadastrado com sucesso.');
      navigation.navigate('Patients');
    } catch {
      show('Erro ao salvar paciente.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Novo Paciente" subtitle="Cadastro de paciente">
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
          <Field label="Alergias" full>
            <Input value={allergies} onChangeText={setAllergies} multiline />
          </Field>
          <Field label="Histórico Familiar" full>
            <Input value={familyHistory} onChangeText={setFamilyHistory} multiline />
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

export default CreatePatientScreen;
