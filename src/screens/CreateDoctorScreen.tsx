import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import DateInput from '../components/DateInput';
import SectionTitle from '../components/SectionTitle';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, errorMessage, isValidDate, isValidEmail, maskCpf } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'CreateDoctor'>;

const CreateDoctorScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState('');
  const [email, setEmail] = useState('');
  const [crm, setCrm] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setName('');
      setCpf('');
      setBirthDate('');
      setSex('');
      setEmail('');
      setCrm('');
      setSpecialty('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim() || !cpf.trim() || !isValidDate(birthDate) || !sex ||
        !isValidEmail(email) || !crm.trim() || !specialty.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(API_URL + 'doctors/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, cpf, birth_date: birthDate, sex, email, crm, specialty }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        show(errorMessage(data, 'Erro ao salvar médico.'), 'error');
      } else {
        show('Médico cadastrado com sucesso.');
        navigation.navigate('Doctors');
      }
    } catch {
      show('Erro ao salvar médico.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Novo Médico" subtitle="Cadastro de médico">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Doctors')} />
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

        <SectionTitle title="Dados do Médico" top={24} />
        <Grid>
          <Field label="CRM">
            <Input value={crm} onChangeText={setCrm} />
          </Field>
          <Field label="Especialidade">
            <Input value={specialty} onChangeText={setSpecialty} />
          </Field>
        </Grid>

        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Doctors')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default CreateDoctorScreen;
