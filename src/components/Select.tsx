import { Picker } from '@react-native-picker/picker';
import { Check, ChevronDown } from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../styles';

type ItemProps = { label: string; value: any };

type Props = {
  selectedValue: any;
  onValueChange: (value: any) => void;
  style?: any;
  children: React.ReactNode;
};

// Opção do Select (mesmo jeito de usar do Picker.Item)
const Item = (_: ItemProps) => null;

// Campo de seleção.
// No navegador e no Android usa o Picker (o <select> normal).
// No iPhone o Picker vira uma "roleta" alta, então mostramos um campo que abre
// a lista de opções vinda de baixo, no estilo do iOS.
const Select = ({ selectedValue, onValueChange, style, children }: Props) => {
  const [open, setOpen] = useState(false);
  const { bottom } = useSafeAreaInsets();

  // o fundo escuro aparece com "fade" (Modal); só a lista sobe deslizando
  const slide = useRef(new Animated.Value(400)).current;
  useEffect(() => {
    if (open) {
      slide.setValue(400);
      Animated.timing(slide, { toValue: 0, duration: 250, useNativeDriver: true }).start();
    }
  }, [open]);

  // junta as opções (inclusive as criadas com .map)
  const items: ItemProps[] = React.Children.toArray(children)
    .filter(React.isValidElement)
    .map((child: any) => ({ label: child.props.label, value: child.props.value }));

  if (Platform.OS !== 'ios') {
    return (
      <Picker selectedValue={selectedValue} onValueChange={onValueChange} style={style}>
        {items.map((item, i) => (
          <Picker.Item key={i} label={item.label} value={item.value} />
        ))}
      </Picker>
    );
  }

  const current = items.find(item => item.value === selectedValue) ?? items[0];

  const choose = (value: any) => {
    setOpen(false);
    onValueChange(value);
  };

  return (
    <>
      <Pressable style={[style, local.field]} onPress={() => setOpen(true)}>
        <Text style={local.fieldText} numberOfLines={1}>{current?.label ?? ''}</Text>
        <ChevronDown size={16} color={colors.text3} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={local.backdrop} onPress={() => setOpen(false)}>
          <Animated.View style={[local.sheet, { paddingBottom: bottom + 12, transform: [{ translateY: slide }] }]}>
            {/* toque dentro da lista não fecha o modal */}
            <Pressable style={{ flexShrink: 1 }}>
              <View style={local.handle} />
              <ScrollView>
                {items.map((item, i) => {
                  const selected = item.value === selectedValue;
                  return (
                    <Pressable key={i} style={[local.option, selected && local.optionSelected]} onPress={() => choose(item.value)}>
                      <Text style={[local.optionText, selected && local.optionTextSelected]}>{item.label}</Text>
                      {selected && <Check size={18} color={colors.accent} />}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
};

Select.Item = Item;

const local = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  fieldText: {
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(16, 40, 34, 0.35)',
  },
  sheet: {
    maxHeight: '60%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 8,
    paddingHorizontal: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  optionSelected: {
    backgroundColor: colors.accentSoft,
  },
  optionText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  optionTextSelected: {
    fontFamily: fonts.semibold,
    color: colors.accent,
  },
});

export default Select;
