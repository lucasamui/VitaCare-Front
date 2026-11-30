import React, { useRef, useState } from 'react';
import { fonts, WEB_ZOOM } from '../styles';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export type StatusOption = {
  value: string;
  label: string;
  colorClass: 'color-blue' | 'color-yellow' | 'color-green' | 'color-red';
};

type Props = {
  value: string;
  options: StatusOption[];
  onChange: (value: string) => void;
};

// Cores de cada status (mesmas do front em Vue)
const COLORS = {
  'color-blue':   { backgroundColor: 'rgba(37, 117, 214, 0.10)', color: '#2575d6' },
  'color-yellow': { backgroundColor: 'rgba(212, 138, 19, 0.12)', color: '#b87410' },
  'color-green':  { backgroundColor: 'rgba(21, 153, 90, 0.12)',  color: '#15995a' },
  'color-red':    { backgroundColor: 'rgba(224, 79, 79, 0.10)',  color: '#e04f4f' },
};

// Botão em formato de pílula que abre um menu para trocar o status
const StatusSelect = ({ value, options, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<any>(null);

  const current = options.find(o => o.value === value);
  const currentColor = current ? COLORS[current.colorClass] : COLORS['color-blue'];

  const toggle = () => {
    // mede a posição do botão na tela para abrir o menu logo abaixo dele
    // (no navegador a medida vem aumentada pelo zoom; divide para posicionar certo)
    btnRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      setMenuPos({ top: (y + height) / WEB_ZOOM + 4, left: x / WEB_ZOOM });
      setOpen(true);
    });
  };

  const select = (val: string) => {
    setOpen(false);
    onChange(val);
  };

  return (
    <View>
      <TouchableOpacity
        ref={btnRef}
        style={[styles.btn, { backgroundColor: currentColor.backgroundColor }]}
        onPress={toggle}
      >
        <Text style={[styles.btnText, { color: currentColor.color }]}>{current?.label}</Text>
        <Text style={[styles.chevron, { color: currentColor.color }]}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="none" onRequestClose={() => setOpen(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)}>
          <View style={[styles.menu, { top: menuPos.top, left: menuPos.left }]}>
            {options.map(o => (
              <TouchableOpacity
                key={o.value}
                style={[styles.option, { backgroundColor: COLORS[o.colorClass].backgroundColor }]}
                onPress={() => select(o.value)}
              >
                <Text style={[styles.optionText, { color: COLORS[o.colorClass].color }]}>{o.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  btnText: {
    fontSize: 12,
    fontFamily: fonts.semibold,
  },
  chevron: {
    fontFamily: fonts.regular,
    fontSize: 10,
  },
  menu: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dbe6e2',
    borderRadius: 8,
    padding: 4,
    gap: 2,
    minWidth: 150,
    shadowColor: '#102822',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 24,
    elevation: 6,
  },
  option: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  optionText: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
});

export default StatusSelect;
