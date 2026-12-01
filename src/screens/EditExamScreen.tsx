import { DrawerScreenProps } from '@react-navigation/drawer';
import React, { useEffect, useState } from 'react';
import Select from '../components/Select';
import { useToast } from '../components/Toast';
import { Button, Field, FormActions, FormCard, Grid, Input, Page, PageHeader } from '../components/ui';
import { API_URL, apiFetch, AUTH_HEADERS, readJson } from '../constants';
import { DrawerParamList } from '../navigation/DrawerNavigator';
import { styles } from '../styles';
import { Consult } from './ConsultsScreen';

type Props = DrawerScreenProps<DrawerParamList, 'EditExam'>;

const EditExamScreen = ({ route, navigation }: Props) => {
  const { show } = useToast();
  const { exam } = route.params;

  const [consult, setConsult] = useState(String(exam.consult));
  const [examType, setExamType] = useState(exam.exam_type);
  const [status, setStatus] = useState(exam.status);
  const [consults, setConsults] = useState<Consult[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setConsult(String(exam.consult));
    setExamType(exam.exam_type);
    setStatus(exam.status);
  }, [exam]);

  // carrega as consultas para o campo de seleção
  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch(API_URL + 'consults/', { headers: AUTH_HEADERS });
        setConsults(await readJson(res));
      } catch {
        show('Erro ao carregar dados.', 'error');
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (saving) return;
    if (!consult || !examType.trim()) {
      show('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch(`${API_URL}exams/${exam.id}/`, {
        method: 'PUT',
        headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ consult: Number(consult), exam_type: examType, status }),
      });
      if (!res.ok) throw new Error();
      show('Exame atualizado com sucesso.');
      navigation.navigate('Exams');
    } catch {
      show('Erro ao salvar exame.', 'error');
    }
    setSaving(false);
  };

  return (
    <Page>
      <PageHeader title="Editar Exame" subtitle="Registro de exame médico">
        <Button title="‹ Voltar" onPress={() => navigation.navigate('Exams')} />
      </PageHeader>
      <FormCard>
        <Grid>
          <Field label="Consulta" full>
            <Select selectedValue={consult} onValueChange={(v) => setConsult(String(v))} style={styles.select}>
              <Select.Item label="---------" value="" />
              {consults.map(c => (
                <Select.Item key={c.id} label={`Consulta #${c.id}`} value={String(c.id)} />
              ))}
            </Select>
          </Field>
          <Field label="Tipo de Exame">
            <Input value={examType} onChangeText={setExamType} />
          </Field>
          <Field label="Status">
            <Select selectedValue={status} onValueChange={setStatus} style={styles.select}>
              <Select.Item label="Solicitado" value="SO" />
              <Select.Item label="Em Andamento" value="AT" />
              <Select.Item label="Concluído" value="CO" />
              <Select.Item label="Cancelado" value="CA" />
            </Select>
          </Field>
        </Grid>
        <FormActions>
          <Button title="Cancelar" onPress={() => navigation.navigate('Exams')} />
          <Button variant="primary" title="Salvar" onPress={handleSave} />
        </FormActions>
      </FormCard>
    </Page>
  );
};

export default EditExamScreen;
