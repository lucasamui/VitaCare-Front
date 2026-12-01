import { DrawerScreenProps } from '@react-navigation/drawer';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useConfirm } from '../components/ConfirmModal';
import StatusSelect, { StatusOption } from '../components/StatusSelect';
import { useToast } from '../components/Toast';
import {
  Button, Column, Input, ListFooter, listProps, PageHeader, TableEmpty, TableHead, TableRow, Td,
} from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, formatDate, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';

type Props = DrawerScreenProps<DrawerParamList, 'Exams'>;

export type Exam = {
  id: number;
  consult: number;
  exam_type: string;
  status: string;
  request_date: string;
};

// opções do status do exame
export const EXAM_STATUS: StatusOption[] = [
  { value: 'SO', label: 'Solicitado', colorClass: 'color-blue' },
  { value: 'AT', label: 'Em Andamento', colorClass: 'color-yellow' },
  { value: 'CO', label: 'Concluído', colorClass: 'color-green' },
  { value: 'CA', label: 'Cancelado', colorClass: 'color-red' },
];

const COLUMNS: Column[] = [
  { label: 'Consulta', flex: 0.9 },
  { label: 'Tipo', flex: 2.6 },
  { label: 'Status', flex: 1.5 },
  { label: 'Solicitado em', flex: 1.3 },
  { label: '', flex: 1.3 },
];

const ExamsScreen = ({ navigation }: Props) => {
  const { show } = useToast();
  const { confirm } = useConfirm();

  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchExams = async () => {
    setLoading(true);
    try {
      const response = await apiFetch(API_URL + 'exams/', { headers: AUTH_HEADERS });
      const data = await readJson(response);
      setExams(data);
    } catch {
      show('Erro ao carregar exames.', 'error');
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      setSearch('');
      fetchExams();
    }, [])
  );

  // atualiza o status direto na tabela
  const updateStatus = async (exam: Exam, newStatus: string) => {
    const old = exam.status;
    setExams(prev => prev.map(e => (e.id === exam.id ? { ...e, status: newStatus } : e)));
    try {
      const res = await apiFetch(`${API_URL}exams/${exam.id}/`, {
        method: 'PATCH',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error();
      show('Status atualizado.');
    } catch {
      // desfaz se der erro
      setExams(prev => prev.map(e => (e.id === exam.id ? { ...e, status: old } : e)));
      show('Erro ao atualizar status.', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm('Excluir este exame?');
    if (!ok) return;
    try {
      const res = await apiFetch(`${API_URL}exams/${id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
      setExams(prev => prev.filter(e => e.id !== id));
      show('Exame excluído com sucesso.');
    } catch {
      show('Erro ao excluir exame.', 'error');
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? exams.filter(e =>
        e.exam_type?.toLowerCase().includes(q) ||
        String(e.consult).includes(q) ||
        EXAM_STATUS.find(o => o.value === e.status)?.label.toLowerCase().includes(q)
      )
    : exams;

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
          onPress={() => navigation.navigate('ExamDetail', { exam: item })}
        >
          <Td flex={0.9}><Text style={styles.muted}>#{item.consult}</Text></Td>
          <Td flex={2.6}><Text style={styles.link}>{item.exam_type}</Text></Td>
          <Td flex={1.5}>
            <StatusSelect
              value={item.status}
              options={EXAM_STATUS}
              onChange={(value) => updateStatus(item, value)}
            />
          </Td>
          <Td flex={1.3}><Text style={styles.muted}>{formatDate(item.request_date)}</Text></Td>
          <Td flex={1.3}>
            <View style={styles.actions}>
              <Button small title="Editar" onPress={() => navigation.navigate('EditExam', { exam: item })} />
              <Button small variant="danger" title="Excluir" onPress={() => handleDelete(item.id)} />
            </View>
          </Td>
        </TableRow>
      )}
      ListHeaderComponent={
        <>
          <PageHeader title="Exames" subtitle="Lista de exames solicitados">
            <Button variant="primary" title="+ Novo Exame" onPress={() => navigation.navigate('CreateExam')} />
          </PageHeader>
          <View style={styles.toolbar}>
            <Input
              value={search}
              onChangeText={setSearch}
              style={styles.search}
              placeholder="Buscar por tipo de exame ou status..."
            />
          </View>
          <TableHead columns={COLUMNS} top />
        </>
      }
      ListEmptyComponent={
        <TableEmpty sides loading={loading} text={search ? 'Nenhum resultado encontrado.' : 'Nenhum exame cadastrado.'} />
      }
      ListFooterComponent={<ListFooter />}
    />
  );
};

export default ExamsScreen;
