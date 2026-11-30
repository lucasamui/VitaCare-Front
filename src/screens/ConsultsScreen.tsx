import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import StatusSelect, { StatusOption } from '../components/StatusSelect';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import {
  Button, Column, Input, ListFooter, listProps, PageHeader, TableEmpty, TableHead, TableRow, Td,
} from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDateTime, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Consults'>;

export type Consult = {
  id: number;
  patient: number;
  doctor: number;
  patient_name: string;
  doctor_name: string;
  cid: number[];
  appointment_date: string;
  anamnesis: string;
  status: string;
};

// opções do status da consulta
export const CONSULT_STATUS: StatusOption[] = [
  { value: 'AG', label: 'Agendada', colorClass: 'color-blue' },
  { value: 'AT', label: 'Em Atendimento', colorClass: 'color-yellow' },
  { value: 'CO', label: 'Concluída', colorClass: 'color-green' },
  { value: 'CA', label: 'Cancelada', colorClass: 'color-red' },
];

const COLUMNS: Column[] = [
  { label: '#', flex: 0.4 },
  { label: 'Paciente', flex: 2.2 },
  { label: 'Médico', flex: 2.4 },
  { label: 'Data/Hora', flex: 1.6 },
  { label: 'Status', flex: 1.4 },
  { label: '', flex: 1.3 },
];

const ConsultsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [consults, setConsults] = useState<Consult[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('');

  const fetchConsults = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'consults/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setConsults(data);
    } catch {
      show('Erro ao carregar consultas.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      clearFilters();
      fetchConsults();
    }, [])
  );

  // lista de médicos sem repetir, para o filtro
  const uniqueDoctors = [...new Set(consults.map(c => c.doctor_name).filter(Boolean))].sort();

  // aplica os três filtros em sequência (texto, status, médico)
  let filtered = consults;
  const q = search.trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(c =>
      String(c.id).includes(q) ||
      c.patient_name?.toLowerCase().includes(q) ||
      c.doctor_name?.toLowerCase().includes(q)
    );
  }
  if (filterStatus) {
    filtered = filtered.filter(c => c.status === filterStatus);
  }
  if (filterDoctor) {
    filtered = filtered.filter(c => c.doctor_name === filterDoctor);
  }

  const hasFilters = !!(search || filterStatus || filterDoctor);

  function clearFilters() {
    setSearch('');
    setFilterStatus('');
    setFilterDoctor('');
  }

  // atualiza o status direto na tabela
  const updateStatus = async (consult: Consult, newStatus: string) => {
    const old = consult.status;
    setConsults(prev => prev.map(c => (c.id === consult.id ? { ...c, status: newStatus } : c)));
    try {
      const res = await apiFetch(`${API_URL}consults/${consult.id}/`, {
        method: 'PATCH',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      show('Status atualizado.');
    } catch {
      // desfaz se der erro
      setConsults(prev => prev.map(c => (c.id === consult.id ? { ...c, status: old } : c)));
      show('Erro ao atualizar status.', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir esta consulta?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}consults/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setConsults(prev => prev.filter(c => c.id !== id));
      show('Consulta excluída com sucesso.');
    } catch {
      show('Erro ao excluir consulta.', 'error');
    }
  };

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
          onPress={() => navigation.navigate('ConsultDetail', { consult: item })}
        >
          <Td flex={0.4}><Text style={styles.mono}>{item.id}</Text></Td>
          <Td flex={2.2}>
            <Text style={styles.link}>
              {item.patient_name}
            </Text>
          </Td>
          <Td flex={2.4}><Text style={styles.muted}>{item.doctor_name}</Text></Td>
          <Td flex={1.6}><Text style={styles.muted}>{formatDateTime(item.appointment_date)}</Text></Td>
          <Td flex={1.4}>
            <StatusSelect
              value={item.status}
              options={CONSULT_STATUS}
              onChange={(value) => updateStatus(item, value)}
            />
          </Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditConsult', { consult: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Consultas" subtitle="Lista de consultas agendadas e realizadas">
            <Button variant="primary" title="+ Nova Consulta" onPress={() => navigation.navigate('CreateConsult')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por nº, paciente ou médico..."
            />
            <Select selectedValue={filterStatus} onValueChange={setFilterStatus} style={styles.filterSelect}>
              <Select.Item label="Todos os status" value="" />
              {CONSULT_STATUS.map(o => (
                <Select.Item key={o.value} label={o.label} value={o.value} />
              ))}
            </Select>
            <Select selectedValue={filterDoctor} onValueChange={setFilterDoctor} style={styles.filterSelect}>
              <Select.Item label="Todos os médicos" value="" />
              {uniqueDoctors.map(d => (
                <Select.Item key={d} label={d} value={d} />
              ))}
            </Select>
            {hasFilters && <Button small title="Limpar filtros" onPress={clearFilters} />}
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading}
          text={hasFilters ? 'Nenhum resultado para os filtros aplicados.' : 'Nenhuma consulta cadastrada.'}
        />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default ConsultsScreen;
