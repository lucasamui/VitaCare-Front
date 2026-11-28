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

type Props = DrawerScreenProps<DrawerParamList, 'Doctors'>;

export type Doctor = {
  id: number;
  name: string;
  cpf: string;
  birth_date: string;
  email: string;
  sex: string;
  crm: string;
  specialty: string;
};

const COLUMNS: Column[] = [
  { label: 'Nome', flex: 2 },
  { label: 'CRM', flex: 1.5 },
  { label: 'Especialidade', flex: 1.6 },
  { label: 'E-mail', flex: 2.2 },
  { label: '', flex: 1.3 },
];

const DoctorsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'doctors/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setDoctors(data);
    } catch {
      show('Erro ao carregar médicos.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchDoctors();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este médico?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}doctors/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setDoctors(prev => prev.filter(d => d.id !== id));
      show('Médico excluído com sucesso.');
    } catch {
      show('Erro ao excluir médico.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? doctors.filter(d =>
        d.name?.toLowerCase().includes(q) ||
        d.crm?.toLowerCase().includes(q) ||
        d.specialty?.toLowerCase().includes(q)
      )
    : doctors;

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
          onPress={() => navigation.navigate('DoctorDetail', { doctor: item })}
        >
          <Td flex={2}>
            <Text style={styles.link}>
              {item.name}
            </Text>
          </Td>
          <Td flex={1.5}><Text style={styles.mono}>{item.crm}</Text></Td>
          <Td flex={1.6}><Text style={styles.muted}>{item.specialty}</Text></Td>
          <Td flex={2.2}><Text style={styles.muted}>{item.email}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditDoctor', { doctor: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Médicos" subtitle="Lista de médicos cadastrados">
            <Button variant="primary" title="+ Novo Médico" onPress={() => navigation.navigate('CreateDoctor')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por nome, CRM ou especialidade..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum médico cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default DoctorsScreen;
