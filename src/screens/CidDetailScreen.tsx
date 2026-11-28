import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import SectionTitle from '../components/SectionTitle';
import { useToast } from '../components/Toast';
import { Button, Field, FieldValue, FormCard, Grid, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Cid } from './CidsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'CidDetail'>;

const CidDetailScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();
  const [cid, setCid] = useState<Cid | null>(null);

  // carrega o CID pelo id recebido da lista
  useFocusEffect(
    useCallback(() => {
      setCid(null);
      const load = async () => {
        try {
          const res = await apiFetch(`${API_URL}cids/${route.params.cid.id}/`, { headers: AUTH_HEADERS });
          if (!res.ok) throw new Error();
          setCid(await readJson(res));
        } catch {
          show('Erro ao carregar CID.', 'error');
        }
      };
      load();
    }, [route.params.cid.id])
  );

  const handleDelete = async () => {
    const ok = await confirm('Excluir este CID?');
    if (!ok || !cid) return;
    try {
      const res = await apiFetch(`${API_URL}cids/${cid.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      show('CID excluído com sucesso.');
      navigation.navigate('Cids');
    } catch {
      show('Erro ao excluir CID.', 'error');
    }
  };

  if (!cid) return <Page>{null}</Page>;

  return (
    <Page>
      <PageHeader title={`CID ${cid.name}`} subtitle="Classificação Internacional de Doenças">
        <View style={styles.actions}>
          <Button title="‹ Voltar" onPress={() => navigation.navigate('Cids')} />
          <Button title="Editar" onPress={() => navigation.navigate('EditCid', { cid })} />
          <Button variant="danger" title="Excluir" onPress={handleDelete} />
        </View>
      </PageHeader>

      <FormCard>
        <SectionTitle title="Dados do CID" />
        <Grid>
          <Field label="Código" full><FieldValue>{cid.name}</FieldValue></Field>
          <Field label="Descrição" full><FieldValue>{cid.description}</FieldValue></Field>
        </Grid>
      </FormCard>
    </Page>
  );
};

export default CidDetailScreen;
