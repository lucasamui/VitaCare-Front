import React, { useState } from 'react';
import {
  ActivityIndicator, Platform, Pressable, ScrollView, Text, TextInput, TextInputProps, useWindowDimensions, View,
} from 'react-native';
import { colors, colWidth, styles, WEB_ZOOM } from '../styles';

// Tela larga (computador) ou estreita (celular)
// (divide pelo zoom para considerar o espaço que sobra depois de aumentar a página)
export const useWide = () => useWindowDimensions().width / WEB_ZOOM > 900;

// Tela de celular: menu lateral (Drawer) no lugar do menu superior e listas em cartões
export const useMobile = () => useWindowDimensions().width / WEB_ZOOM < 640;

// Rodapé igual ao do site
export const Footer = () => (
  <Text style={styles.footer}>VitaCare · Sistema de gestão de clínica médica</Text>
);

// Página com rolagem, conteúdo centralizado e rodapé
export const Page = ({ children }: { children: React.ReactNode }) => (
  <ScrollView style={styles.page} contentContainerStyle={styles.pageContent}>
    <View style={styles.main}>{children}</View>
    <Footer />
  </ScrollView>
);

// Cabeçalho da página: título, subtítulo e botões à direita
export const PageHeader = ({ title, subtitle, children }: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) => {
  const wide = useWide();
  return (
    <View style={[styles.pageHeader, !wide && styles.pageHeaderNarrow]}>
      <View>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {children}
    </View>
  );
};

type ButtonProps = {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'ghost' | 'danger';
  small?: boolean;
};

// Botão em formato de pílula (primary, ghost ou danger)
export const Button = ({ title, onPress, variant = 'ghost', small }: ButtonProps) => (
  <Pressable
    onPress={onPress}
    style={(state: any) => [
      styles.btn,
      small && styles.btnSm,
      styles[variant],
      state.hovered && styles[`${variant}Hover`],
    ]}
  >
    {(state: any) => (
      <Text
        style={[
          styles.btnText,
          small && styles.btnTextSm,
          styles[`${variant}Text`],
          state.hovered && (styles as any)[`${variant}TextHover`],
        ]}
      >
        {title}
      </Text>
    )}
  </Pressable>
);

// Campo de texto com a borda verde ao focar
export const Input = ({ style, multiline, ...props }: TextInputProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      {...props}
      multiline={multiline}
      placeholderTextColor={colors.text3}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.input, multiline && styles.textarea, focused && styles.inputFocus, style]}
    />
  );
};

// Grade de campos do formulário (2 colunas no computador, 1 no celular)
export const Grid = ({ children, top = 0 }: { children: React.ReactNode; top?: number }) => (
  <View style={[styles.grid, { marginTop: top }]}>{children}</View>
);

// Campo do formulário: rótulo + conteúdo; "full" ocupa a linha inteira
export const Field = ({ label, full, children }: {
  label: string;
  full?: boolean;
  children: React.ReactNode;
}) => {
  const wide = useWide();
  return (
    <View style={[styles.group, { width: full || !wide ? '100%' : colWidth(2, 20) }]}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
};

// Valor somente leitura (fichas)
export const FieldValue = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.fieldValue}>{children}</Text>
);

// Cartão branco que envolve os formulários e as fichas
export const FormCard = ({ children }: { children: React.ReactNode }) => {
  const wide = useWide();
  return <View style={[styles.formCard, !wide && styles.formCardNarrow]}>{children}</View>;
};

// Botões no fim do formulário
export const FormActions = ({ children }: { children: React.ReactNode }) => (
  <View style={styles.formActions}>{children}</View>
);

// ---------- Tabelas ----------

export type Column = { label: string; flex: number };

// Cabeçalho da tabela; "top" desenha as bordas de cima (usado nas listas com FlatList)
// No celular não aparece: cada linha vira um cartão com o nome da coluna ao lado do valor
export const TableHead = ({ columns, top }: { columns: Column[]; top?: boolean }) => {
  const mobile = useMobile();
  if (mobile) return null;
  return (
    <View style={[styles.tr, styles.thead, top && styles.theadTop]}>
      {columns.map((c, i) => (
        <Text key={i} style={[styles.th, { flex: c.flex }]}>{c.label}</Text>
      ))}
    </View>
  );
};

// Linha da tabela (listras alternadas e destaque ao passar o mouse)
// onPress: clicar em qualquer lugar da linha abre a ficha do registro
// columns: no celular, usado para escrever o nome de cada coluna dentro do cartão
export const TableRow = ({ index, last, sides, onPress, columns, children }: {
  index: number;
  last?: boolean;
  sides?: boolean;
  onPress?: () => void;
  columns?: Column[];
  children: React.ReactNode;
}) => {
  const mobile = useMobile();

  if (mobile) {
    // passa o nome da coluna para cada célula (Td) mostrar dentro do cartão
    const cells = React.Children.toArray(children).map((child, i) =>
      React.isValidElement(child) ? React.cloneElement(child as React.ReactElement<any>, { label: columns?.[i]?.label }) : child
    );
    return (
      <Pressable
        onPress={onPress}
        style={(state: any) => [
          onPress && isWeb && ({ cursor: 'pointer' } as any),
          styles.card,
          state.hovered && styles.rowHover,
        ]}
      >
        {cells}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={(state: any) => [
        onPress && isWeb && ({ cursor: 'pointer' } as any),
        styles.tr,
        styles.row,
        sides && styles.rowSides,
        !last && styles.rowDivider,
        index % 2 === 1 && styles.rowEven,
        state.hovered && styles.rowHover,
        last && sides && styles.rowLast,
      ]}
    >
      {children}
    </Pressable>
  );
};

// Célula da tabela; no celular vira uma linha "Coluna: valor" dentro do cartão
export const Td = ({ flex, label, children }: { flex: number; label?: string; children?: React.ReactNode }) => {
  const mobile = useMobile();
  if (mobile) {
    return (
      <View style={styles.cardField}>
        {!!label && <Text style={styles.cardLabel}>{label}</Text>}
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    );
  }
  return <View style={[styles.td, { flex }]}>{children}</View>;
};

// Linha "nenhum registro"
// Enquanto a lista carrega mostra o ActivityIndicator (como no roteiro); depois, o texto
export const TableEmpty = ({ text, sides, loading }: { text: string; sides?: boolean; loading?: boolean }) => {
  const mobile = useMobile();
  return (
    <View style={mobile ? styles.card : [styles.row, sides && styles.rowSides, sides && styles.rowLast]}>
      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ padding: 40 }} />
      ) : (
        <Text style={styles.empty}>{text}</Text>
      )}
    </View>
  );
};

// Cartão da tabela (para tabelas pequenas montadas com .map)
// (no celular as linhas já são cartões, então não desenha a moldura)
export const TableCard = ({ children }: { children: React.ReactNode }) => {
  const mobile = useMobile();
  return <View style={mobile ? undefined : styles.tableCard}>{children}</View>;
};

// Espaço do FlatList para a página ficar com a mesma largura do site
export const listProps = {
  style: styles.page,
  contentContainerStyle: [styles.main, { flexGrow: 1 }],
};

// Rodapé do FlatList: rodapé do site
export const ListFooter = () => (
  <Text style={[styles.footer, { paddingHorizontal: 0 }]}>VitaCare · Sistema de gestão de clínica médica</Text>
);

export const isWeb = Platform.OS === 'web';
