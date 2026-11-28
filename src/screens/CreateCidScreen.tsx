import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';

type Props = DrawerScreenProps<DrawerParamList, 'CreateCid'>;

const CreateCidScreen = ({ navigation }: Props) => {
  const { show } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setName('');
      setDescription('');
    }, [])
  );

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim() || !description.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(API_URL + 'cids/', {
        method: 'POST',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });
      if (!res.ok) throw new Error();
      show('CID criado com sucesso.');
      navigation.navigate('Cids');
    } catch {
      show('Erro ao salvar CID.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Novo CID" subtitle="Cadastro de Classificação Internacional de Doenças">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Cids')} />
      </PageHeader>
      <FormCard>
        <Grid>
          <Field label="Código" full>
            <Input value={name} onChangeText={setName} />
          </Field>
          <Field label="Descrição" full>
            <Input value={description} onChangeText={setDescription} multiline />
          </Field>
        </Grid>
        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Cids')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default CreateCidScreen;
