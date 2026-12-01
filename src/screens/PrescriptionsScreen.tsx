import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import { useToast } from '../components/Toast';
import {
  Button, Column, Input, ListFooter, listProps, PageHeader, TableEmpty, TableHead, TableRow, Td,
} from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDate, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Prescriptions'>;

export type Prescription = {
  id: number;
  consult: number;
  patient: number;
  doctor: number;
  patient_name: string;
  doctor_name: string;
  issue_date: string;
  instructions: string;
};

export type PrescriptionItem = {
  id: number;
  prescription: number;
  medication: number;
  quantity: string;
  dosage: string;
  frequency: string;
  duration: string;
};

const COLUMNS: Column[] = [
  { label: '#', flex: 0.4 },
  { label: 'Paciente', flex: 2.4 },
  { label: 'Médico', flex: 2.6 },
  { label: 'Emitida em', flex: 1.2 },
  { label: '', flex: 1.3 },
];

const PrescriptionsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPrescriptions = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'prescriptions/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setPrescriptions(data);
    } catch {
      show('Erro ao carregar receitas.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchPrescriptions();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir esta receita?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}prescriptions/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setPrescriptions(prev => prev.filter(p => p.id !== id));
      show('Receita excluída com sucesso.');
    } catch {
      show('Erro ao excluir receita.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? prescriptions.filter(p =>
        String(p.id).includes(q) ||
        p.patient_name?.toLowerCase().includes(q) ||
        p.doctor_name?.toLowerCase().includes(q)
      )
    : prescriptions;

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
          onPress={() => navigation.navigate('PrescriptionDetail', { prescription: item })}
        >
          <Td flex={0.4}><Text style={styles.mono}>{item.id}</Text></Td>
          <Td flex={2.4}>
            <Text style={styles.link}>
              {item.patient_name}
            </Text>
          </Td>
          <Td flex={2.6}><Text style={styles.muted}>{item.doctor_name}</Text></Td>
          <Td flex={1.2}><Text style={styles.muted}>{formatDate(item.issue_date)}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditPrescription', { prescription: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Receitas" subtitle="Lista de receitas emitidas">
            <Button variant="primary" title="+ Nova Receita" onPress={() => navigation.navigate('CreatePrescription')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por nº, paciente ou médico..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhuma receita cadastrada.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default PrescriptionsScreen;
