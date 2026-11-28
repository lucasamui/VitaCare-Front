import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { colors, fonts, styles } from '../styles';

type Props = {
  value: string;
  onChange: (value: string) => void;
  mode?: 'date' | 'datetime';
};

const pad = (n: number) => String(n).padStart(2, '0');

// "AAAA-MM-DD" ou "AAAA-MM-DD HH:MM" -> Date (no horário local)
const toDate = (value: string) => {
  const [d, t = '00:00'] = value.split(' ');
  const [y, m, day] = d.split('-').map(Number);
  const [h, min] = t.split(':').map(Number);
  const date = new Date(y, (m || 1) - 1, day || 1, h || 0, min || 0);
  return isNaN(date.getTime()) ? new Date() : date;
};

// Date -> "AAAA-MM-DD" ou "AAAA-MM-DD HH:MM" (formato que os formulários já usam)
const fromDate = (date: Date, mode: 'date' | 'datetime') => {
  const d = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  return mode === 'date' ? d : `${d} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Texto mostrado no campo: DD/MM/AAAA ou DD/MM/AAAA HH:MM
const label = (value: string, mode: 'date' | 'datetime') => {
  const date = toDate(value);
  const d = `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
  return mode === 'date' ? d : `${d} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// Campo de data.
// No navegador usa o calendário do próprio navegador (igual ao site antigo).
// No celular usa o calendário nativo: no iPhone o seletor do iOS, no Android os diálogos de data e hora.
const DateInput = ({ value, onChange, mode = 'date' }: Props) => {
  const [focused, setFocused] = useState(false);
  const [showIos, setShowIos] = useState(false);

  // ---------- Android: abre o diálogo de data e, se for data e hora, depois o de hora ----------
  if (Platform.OS === 'android') {
    const open = () => {
      DateTimePickerAndroid.open({
        value: value ? toDate(value) : new Date(),
        mode: 'date',
        onChange: (event, picked) => {
          if (event.type !== 'set' || !picked) return;
          if (mode === 'date') return onChange(fromDate(picked, 'date'));
          DateTimePickerAndroid.open({
            value: picked,
            mode: 'time',
            is24Hour: true,
            onChange: (ev, time) => {
              if (ev.type === 'set' && time) onChange(fromDate(time, 'datetime'));
            },
          });
        },
      });
    };
    return (
      <Pressable style={styles.input} onPress={open}>
        <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: value ? colors.text : colors.text3 }}>
          {value ? label(value, mode) : 'Selecionar data'}
        </Text>
      </Pressable>
    );
  }

  // ---------- iPhone: seletor compacto do iOS (toca e abre o calendário) ----------
  if (Platform.OS === 'ios') {
    if (!value && !showIos) {
      return (
        <Pressable style={styles.input} onPress={() => setShowIos(true)}>
          <Text style={{ fontFamily: fonts.regular, fontSize: 14, color: colors.text3 }}>Selecionar data</Text>
        </Pressable>
      );
    }
    return (
      <View style={{ alignItems: 'flex-start' }}>
        <DateTimePicker
          value={value ? toDate(value) : new Date()}
          mode={mode === 'date' ? 'date' : 'datetime'}
          display="compact"
          locale="pt-BR"
          accentColor={colors.accent}
          onChange={(_, picked) => picked && onChange(fromDate(picked, mode))}
        />
      </View>
    );
  }

  // ---------- Navegador ----------
  // o input datetime-local usa "T" entre data e hora; no formulário guardamos com espaço
  const htmlValue = mode === 'datetime' ? value.replace(' ', 'T') : value;

  return React.createElement('input', {
    type: mode === 'date' ? 'date' : 'datetime-local',
    value: htmlValue,
    onChange: (e: any) => {
      const v: string = e.target.value;
      onChange(mode === 'datetime' ? v.replace('T', ' ') : v);
    },
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    style: {
      background: colors.surface,
      border: `1px solid ${focused ? colors.accent : colors.border}`,
      boxShadow: focused ? '0 0 0 3px rgba(15, 143, 116, 0.10)' : 'none',
      borderRadius: 10,
      padding: '11px 13px',
      fontFamily: fonts.regular,
      fontSize: 14,
      color: colors.text,
      outline: 'none',
      width: '100%',
      boxSizing: 'border-box',
    },
  });
};

export default DateInput;
