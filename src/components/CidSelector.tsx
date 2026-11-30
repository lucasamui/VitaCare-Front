import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Cid } from '../screens/CidsScreen';
import { colors, fonts } from '../styles';

type Props = {
  cids: Cid[];
  selected: number[];
  onChange: (selected: number[]) => void;
};

// Painel que abre/fecha com busca e caixinhas para marcar vários CIDs
const CidSelector = ({ cids, selected, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();
  const filtered = q
    ? cids.filter(c =>
        (c.name ?? '').toLowerCase().includes(q) ||
        (c.description ?? '').toLowerCase().includes(q)
      )
    : cids;

  // marca ou desmarca um CID
  const toggle = (id: number) => {
    if (selected.includes(id)) {
      onChange(selected.filter(s => s !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  return (
    <View style={styles.selector}>
      <TouchableOpacity style={styles.toggle} onPress={() => setOpen(!open)}>
        <Text style={[styles.arrow, open && styles.arrowOpen]}>▶</Text>
        <Text style={styles.toggleText}>
          {selected.length ? `${selected.length} selecionado(s)` : 'Selecionar CIDs'}
        </Text>
      </TouchableOpacity>

      {open && (
        <View style={styles.panel}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            style={styles.search}
            placeholder="Buscar por código ou doença..."
            placeholderTextColor={colors.text3}
          />
          <ScrollView style={styles.list} nestedScrollEnabled>
            {filtered.map(c => {
              const checked = selected.includes(c.id);
              return (
                <TouchableOpacity key={c.id} style={styles.option} onPress={() => toggle(c.id)}>
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <Text style={styles.check}>✓</Text>}
                  </View>
                  <Text style={styles.optionText}>{c.name} - {c.description}</Text>
                </TouchableOpacity>
              );
            })}
            {filtered.length === 0 && <Text style={styles.empty}>Nenhum CID encontrado.</Text>}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  selector: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface2,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  arrow: {
    fontFamily: fonts.regular,
    fontSize: 10,
    color: colors.text,
  },
  arrowOpen: {
    transform: [{ rotate: '90deg' }],
  },
  toggleText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  panel: {
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  search: {
    fontFamily: fonts.regular,
    marginVertical: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    fontSize: 13,
    color: colors.text,
  },
  list: {
    maxHeight: 200,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  checkbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.text3,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  check: {
    color: '#fff',
    fontSize: 11,
    fontFamily: fonts.bold,
  },
  optionText: {
    fontFamily: fonts.regular,
    flexShrink: 1,
    fontSize: 14,
    color: colors.text,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text3,
    paddingVertical: 8,
  },
});

export default CidSelector;
