import { DrawerScreenProps } from '@react-navigation/drawer';
import React, { useEffect, useState } from 'react';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';

type Props = DrawerScreenProps<DrawerParamList, 'EditMedication'>;

const EditMedicationScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { medication: item } = route.params;

  const [medication, setMedication] = useState(item.medication);
  const [brand, setBrand] = useState(item.brand);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setMedication(item.medication);
    setBrand(item.brand);
  }, [item]);

  const handleSave = async () => {
    if (saving) return;
    if (!medication.trim() || !brand.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(`${API_URL}medications/${item.id}/`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ medication, brand }),
      });
      if (!res.ok) throw new Error();
      show('Medicamento atualizado com sucesso.');
      navigation.navigate('Medications');
    } catch {
      show('Erro ao salvar medicamento.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Editar Medicamento" subtitle="Cadastro de medicamentos">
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

export default EditMedicationScreen;
