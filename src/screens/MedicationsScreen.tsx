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

type Props = DrawerScreenProps<DrawerParamList, 'Medications'>;

export type Medication = {
  id: number;
  medication: string;
  brand: string;
};

const COLUMNS: Column[] = [
  { label: 'Medicamento', flex: 2 },
  { label: 'Marca', flex: 2 },
  { label: '', flex: 1.3 },
];

const MedicationsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [medications, setMedications] = useState<Medication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchMedications = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'medications/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setMedications(data);
    } catch {
      show('Erro ao carregar medicamentos.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchMedications();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este medicamento?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}medications/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setMedications(prev => prev.filter(m => m.id !== id));
      show('Medicamento excluído com sucesso.');
    } catch {
      show('Erro ao excluir medicamento.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? medications.filter(m =>
        m.medication?.toLowerCase().includes(q) ||
        m.brand?.toLowerCase().includes(q)
      )
    : medications;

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
          onPress={() => navigation.navigate('MedicationDetail', { medication: item })}
        >
          <Td flex={2}><Text style={styles.link}>{item.medication}</Text></Td>
          <Td flex={2}><Text style={styles.muted}>{item.brand}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditMedication', { medication: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Medicamentos" subtitle="Lista de medicamentos cadastrados">
            <Button variant="primary" title="+ Novo Medicamento" onPress={() => navigation.navigate('CreateMedication')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por medicamento ou marca..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum medicamento cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default MedicationsScreen;
