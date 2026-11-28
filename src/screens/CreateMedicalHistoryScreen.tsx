import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';

type Props = DrawerScreenProps<DrawerParamList, 'CreateMedicalHistory'>;

const CreateMedicalHistoryScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [allergies, setAllergies] = useState('');
  const [familyHistory, setFamilyHistory] = useState('');
  const [patientName, setPatientName] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setAllergies('');
      setFamilyHistory('');
      setPatientName('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!allergies.trim() || !familyHistory.trim() || !patientName.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(API_URL + 'medicalhistories/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ allergies, family_history: familyHistory, patient_name: patientName }),
      });
      if (!res.ok) throw new Error();
      show('Histórico criado com sucesso.');
      navigation.navigate('MedicalHistories');
    } catch {
      show('Erro ao salvar histórico.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Novo Histórico Médico" subtitle="Registro de histórico médico">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('MedicalHistories')} />
      </PageHeader>
      <FormCard>
        <Grid>
          <Field label="Alergias" full>
            <Input value={allergies} onChangeText={setAllergies} multiline />
          </Field>
          <Field label="Histórico Familiar" full>
            <Input value={familyHistory} onChangeText={setFamilyHistory} multiline />
          </Field>
          <Field label="Nome do Paciente" full>
            <Input value={patientName} onChangeText={setPatientName} />
          </Field>
        </Grid>
        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('MedicalHistories')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default CreateMedicalHistoryScreen;
