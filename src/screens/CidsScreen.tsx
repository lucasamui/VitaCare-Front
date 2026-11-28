import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import {
  Button, Column, Input, ListFooter, listProps, PageHeader, TableEmpty, TableHead, TableRow, Td,
} from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Cids'>;

export type Cid = {
  id: number;
  name: string;
  description: string;
};

const COLUMNS: Column[] = [
  { label: 'Código', flex: 1 },
  { label: 'Descrição', flex: 3 },
  { label: '', flex: 1.3 },
];

const CidsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [cids, setCids] = useState<Cid[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchCids = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'cids/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setCids(data);
    } catch {
      show('Erro ao carregar CIDs.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchCids();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este CID?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}cids/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setCids(prev => prev.filter(c => c.id !== id));
      show('CID excluído com sucesso.');
    } catch {
      show('Erro ao excluir CID.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? cids.filter(c =>
        c.name?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      )
    : cids;

  return (
    <FlatList
      {...listProps}
      data={filtered}
      keyExtractor={(item) => item.id.toString()}
      renderItem={({ item, index }) => (
        <TableRow
          columns={COLUMNS}
          index={index}
          last={index === filtered.length - 1}
          sides
          onPress={() => navigation.navigate('CidDetail', { cid: item })}
        >
          <Td flex={1}><Text style={styles.link}>{item.name}</Text></Td>
          <Td flex={3}>
            <Text style={styles.muted}>
              {item.description?.slice(0, 60)}{item.description?.length > 60 ? '...' : ''}
            </Text>
          </Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditCid', { cid: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="CIDs" subtitle="Classificações Internacionais de Doenças">
            <Button variant="primary" title="+ Novo CID" onPress={() => navigation.navigate('CreateCid')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por código ou descrição..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum CID cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default CidsScreen;
