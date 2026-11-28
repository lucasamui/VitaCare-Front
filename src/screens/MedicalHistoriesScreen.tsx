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

type Props = DrawerScreenProps<DrawerParamList, 'MedicalHistories'>;

export type MedicalHistory = {
  id: number;
  allergies: string;
  family_history: string;
  patient_name: string;
};

const COLUMNS: Column[] = [
  { label: '#', flex: 0.4 },
  { label: 'Nome do Paciente', flex: 2 },
  { label: 'Alergias', flex: 2 },
  { label: 'Histórico Familiar', flex: 2 },
  { label: '', flex: 1.3 },
];

const truncate = (text: string, max: number) => {
  if (!text) return '';
  return text.length > max ? text.slice(0, max) + '...' : text;
};

const MedicalHistoriesScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [histories, setHistories] = useState<MedicalHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchHistories = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'medicalhistories/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setHistories(data);
    } catch {
      show('Erro ao carregar históricos.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchHistories();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este histórico?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}medicalhistories/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setHistories(prev => prev.filter(h => h.id !== id));
      show('Histórico excluído com sucesso.');
    } catch {
      show('Erro ao excluir histórico.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? histories.filter(h =>
        String(h.id).includes(q) ||
        h.patient_name?.toLowerCase().includes(q) ||
        h.allergies?.toLowerCase().includes(q) ||
        h.family_history?.toLowerCase().includes(q)
      )
    : histories;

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
          onPress={() => navigation.navigate('MedicalHistoryDetail', { history: item })}
        >
          <Td flex={0.4}><Text style={styles.mono}>{item.id}</Text></Td>
          <Td flex={2}><Text style={styles.link}>{truncate(item.patient_name, 30)}</Text></Td>
          <Td flex={2}><Text style={styles.muted}>{truncate(item.allergies, 40)}</Text></Td>
          <Td flex={2}><Text style={styles.muted}>{truncate(item.family_history, 40)}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditMedicalHistory', { history: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Históricos Médicos" subtitle="Registros de históricos médicos">
            <Button variant="primary" title="+ Novo Histórico" onPress={() => navigation.navigate('CreateMedicalHistory')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por nº, paciente ou alergias..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum histórico cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default MedicalHistoriesScreen;
