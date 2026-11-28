import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';

type Props = DrawerScreenProps<DrawerParamList, 'CreateMedication'>;

const CreateMedicationScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [medication, setMedication] = useState('');
  const [brand, setBrand] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setMedication('');
      setBrand('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!medication.trim() || !brand.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(API_URL + 'medications/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ medication, brand }),
      });
      if (!res.ok) throw new Error();
      show('Medicamento criado com sucesso.');
      navigation.navigate('Medications');
    } catch {
      show('Erro ao salvar medicamento.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Novo Medicamento" subtitle="Cadastro de medicamentos">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Medications')} />
      </PageHeader>
      <FormCard>
        <Grid>
          <Field label="Medicamento">
            <Input value={medication} onChangeText={setMedication} />
          </Field>
          <Field label="Marca">
            <Input value={brand} onChangeText={setBrand} />
          </Field>
        </Grid>
        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Medications')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default CreateMedicationScreen;
