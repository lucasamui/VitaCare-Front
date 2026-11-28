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

type Props = DrawerScreenProps<DrawerParamList, 'Patients'>;

export type Patient = {
  id: number;
  name: string;
  cpf: string;
  birth_date: string;
  email: string;
  sex: string;
  allergies: number | null;
  emergency_contact: string;
  health_insurance: string;
};

const COLUMNS: Column[] = [
  { label: 'Nome', flex: 2 },
  { label: 'CPF', flex: 1.6 },
  { label: 'Convênio', flex: 1.5 },
  { label: 'Contato Emergência', flex: 2.2 },
  { label: '', flex: 1.3 },
];

const PatientsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'patients/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setPatients(data);
    } catch {
      show('Erro ao carregar pacientes.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchPatients();
    }, [])
  );

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este paciente?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}patients/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setPatients(prev => prev.filter(p => p.id !== id));
      show('Paciente excluído com sucesso.');
    } catch {
      show('Erro ao excluir paciente.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? patients.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.cpf?.toLowerCase().includes(q) ||
        p.health_insurance?.toLowerCase().includes(q)
      )
    : patients;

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
          onPress={() => navigation.navigate('PatientDetail', { patient: item })}
        >
          <Td flex={2}>
            <Text style={styles.link}>
              {item.name}
            </Text>
          </Td>
          <Td flex={1.6}><Text style={styles.mono}>{item.cpf}</Text></Td>
          <Td flex={1.5}><Text style={styles.muted}>{item.health_insurance}</Text></Td>
          <Td flex={2.2}><Text style={styles.muted}>{item.emergency_contact}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditPatient', { patient: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Pacientes" subtitle="Lista de pacientes cadastrados">
            <Button variant="primary" title="+ Novo Paciente" onPress={() => navigation.navigate('CreatePatient')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por nome, CPF ou convênio..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum paciente cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default PatientsScreen;
