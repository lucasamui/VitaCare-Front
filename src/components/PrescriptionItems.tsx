import React, { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { API_URL, apiFetch, AUTH_HEADERS } from '../constants';
import { Medication } from '../screens/MedicationsScreen';
import { colors, fonts, WEB_ZOOM } from '../styles';
import { Button, Column, Input, TableCard, TableHead, TableRow, Td } from './ui';

// Item da receita enquanto está sendo editado no formulário
export type ItemForm = {
  id: number | null;
  medication: number | null;
  quantity: string;
  dosage: string;
  frequency: string;
  duration: string;
  toDelete: boolean;
};

export const newItem = (): ItemForm => ({
  id: null, medication: null, quantity: '', dosage: '', frequency: '', duration: '', toDelete: false,
});

// A receita precisa de pelo menos um medicamento, e cada medicamento escolhido
// precisa de quantidade, dosagem, frequência e duração
export const itemsValid = (items: ItemForm[]) => {
  const filled = items.filter(item => !item.toDelete && item.medication);
  return filled.length > 0 && filled.every(item =>
    item.quantity.trim() && item.dosage.trim() && item.frequency.trim() && item.duration.trim()
  );
};

// Salva os itens na API: apaga os marcados, atualiza os existentes e cria os novos
export const saveItems = async (prescriptionId: number, items: ItemForm[]) => {
  for (const item of items) {
    if (item.toDelete && item.id) {
      const res = await apiFetch(`${API_URL}prescriptionitems/${item.id}/`, { method: 'DELETE', headers: AUTH_HEADERS });
      if (!res.ok) throw new Error();
    } else if (!item.toDelete && item.medication) {
      const payload = {
        prescription: prescriptionId,
        medication: item.medication,
        quantity: item.quantity,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
      };
      const res = await apiFetch(
        item.id ? `${API_URL}prescriptionitems/${item.id}/` : API_URL + 'prescriptionitems/',
        {
          method: item.id ? 'PUT' : 'POST',
          headers: { ...AUTH_HEADERS, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error();
    }
  }
};

const COLUMNS: Column[] = [
  { label: 'Medicamento', flex: 2.4 },
  { label: 'Quantidade', flex: 1 },
  { label: 'Dosagem', flex: 1 },
  { label: 'Frequência', flex: 1 },
  { label: 'Duração', flex: 1 },
  { label: 'Remover', flex: 0.7 },
];

type Props = {
  items: ItemForm[];
  medications: Medication[];
  onChange: (items: ItemForm[]) => void;
};

// Tabela dinâmica de itens da receita, com busca de medicamentos
const PrescriptionItems = ({ items, medications, onChange }: Props) => {
  const update = (index: number, changes: Partial<ItemForm>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)));
  };

  // item já salvo é marcado para apagar; item novo sai direto da lista
  const removeItem = (index: number) => {
    const item = items[index];
    if (item.id) {
      update(index, { toDelete: true });
    } else {
      onChange(items.filter((_, i) => i !== index));
    }
  };

  const visible = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.toDelete);

  return (
    <View>
      <View style={{ marginBottom: 16 }}>
        <TableCard>
          <TableHead columns={COLUMNS} />
          {visible.map(({ item, index }, i) => (
            <TableRow key={index} columns={COLUMNS} index={i} last={i === visible.length - 1}>
              <Td flex={2.4}>
                <MedicationSelect
                  value={item.medication}
                  medications={medications}
                  onChange={(medication) => update(index, { medication })}
                />
              </Td>
              <Td flex={1}>
                <Input value={item.quantity} onChangeText={(v) => update(index, { quantity: v })} />
              </Td>
              <Td flex={1}>
                <Input value={item.dosage} onChangeText={(v) => update(index, { dosage: v })} />
              </Td>
              <Td flex={1}>
                <Input value={item.frequency} onChangeText={(v) => update(index, { frequency: v })} />
              </Td>
              <Td flex={1}>
                <Input value={item.duration} onChangeText={(v) => update(index, { duration: v })} />
              </Td>
              <Td flex={0.7}>
                <TouchableOpacity style={local.checkbox} onPress={() => removeItem(index)} />
              </Td>
            </TableRow>
          ))}
        </TableCard>
      </View>
      <Button title="+ Adicionar Item" onPress={() => onChange([...items, newItem()])} />
    </View>
  );
};

type SelectProps = {
  value: number | null;
  medications: Medication[];
  onChange: (id: number) => void;
};

// Botão que abre um painel com busca para escolher o medicamento
const MedicationSelect = ({ value, medications, onChange }: SelectProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
  const btnRef = useRef<any>(null);

  const current = medications.find(m => m.id === value);

  const q = search.trim().toLowerCase();
  const filtered = q
    ? medications.filter(m =>
        m.medication.toLowerCase().includes(q) ||
        m.brand.toLowerCase().includes(q)
      )
    : medications;

  const toggle = () => {
    // mede a posição do botão para abrir o painel logo abaixo dele
    // (no navegador a medida vem aumentada pelo zoom; divide para posicionar certo)
    btnRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      setPos({ top: (y + height) / WEB_ZOOM + 4, left: x / WEB_ZOOM, width: width / WEB_ZOOM });
      setSearch('');
      setOpen(true);
    });
  };

  const select = (id: number) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <View>
      <TouchableOpacity ref={btnRef} style={local.trigger} onPress={toggle}>
        <Text style={[local.arrow, open && { transform: [{ rotate: '90deg' }] }]}>▶</Text>
        <Text style={local.triggerText} numberOfLines={1}>
          {current ? `${current.medication} - ${current.brand}` : 'Selecionar Medicamento'}
        </Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)}>
          <Pressable style={[local.panel, { top: pos.top, left: pos.left, width: Math.max(pos.width, 260) }]}>
            <TextInput
              value={search}
              onChangeText={setSearch}
              style={local.search}
              placeholder="Buscar por medicamento ou marca..."
              placeholderTextColor={colors.text3}
            />
            <ScrollView style={{ maxHeight: 200 }}>
              {filtered.map(m => {
                const selected = m.id === value;
                return (
                  <Pressable
                    key={m.id}
                    style={(state: any) => [
                      local.option,
                      state.hovered && !selected && { backgroundColor: colors.surface3 },
                      selected && local.optionSelected,
                    ]}
                    onPress={() => select(m.id)}
                  >
                    <Text style={[local.optionText, selected && { color: '#fff' }]}>
                      {m.medication} - {m.brand}
                    </Text>
                  </Pressable>
                );
              })}
              {filtered.length === 0 && <Text style={local.empty}>Nenhum medicamento encontrado.</Text>}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const local = StyleSheet.create({
  checkbox: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#767676',
    backgroundColor: colors.surface,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  arrow: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.text,
  },
  triggerText: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
  },
  panel: {
    position: 'absolute',
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    boxShadow: '0 8px 24px rgba(16, 40, 34, 0.15)',
  },
  search: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
    marginBottom: 8,
    outlineWidth: 0,
  },
  option: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginBottom: 4,
  },
  optionSelected: {
    backgroundColor: colors.accent,
  },
  optionText: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.text3,
    paddingVertical: 4,
  },
});

export default PrescriptionItems;
