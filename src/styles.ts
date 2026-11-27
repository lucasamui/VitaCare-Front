import { Platform, StyleSheet } from 'react-native';

// Cores do VitaCare (as mesmas variáveis do style.css do projeto)
export const colors = {
  bg: '#f4f7f6',
  surface: '#ffffff',
  surface2: '#f0f5f3',
  surface3: '#e4eeea',
  border: '#dbe6e2',
  accent: '#0f8f74',
  accentHover: '#0b7861',
  accentSoft: 'rgba(15, 143, 116, 0.10)',
  coral: '#ff7a59',
  success: '#15995a',
  danger: '#e04f4f',
  text: '#1b2b28',
  text2: '#586c67',
  text3: '#8fa29d',
};

// Zoom da página no navegador: 1.1 deixa o 100% do navegador igual ao antigo 110%
// (no celular continua 1, sem zoom)
export const WEB_ZOOM = Platform.OS === 'web' ? 1.1 : 1;

// Fontes: família Red Hat (Text nos textos, Display nos títulos e na logo, Mono nos números)
export const fonts = {
  regular: 'RedHatText_400Regular',
  medium: 'RedHatText_500Medium',
  semibold: 'RedHatText_600SemiBold',
  bold: 'RedHatText_700Bold',
  extrabold: 'RedHatDisplay_800ExtraBold',
  mono: 'RedHatMono_400Regular',
};

// Largura de uma coluna em uma grade de "n" colunas com espaço "gap" entre elas
export const colWidth = (n: number, gap: number): any =>
  Platform.OS === 'web' ? `calc(${100 / n}% - ${(gap * (n - 1)) / n}px)` : `${100 / n - 2}%`;

export const SHADOW = '0 1px 2px rgba(16, 40, 34, 0.04), 0 4px 16px rgba(16, 40, 34, 0.06)';

export const styles = StyleSheet.create({
  // Página
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pageContent: {
    flexGrow: 1,
  },
  main: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingTop: 32,
    paddingHorizontal: 24,
  },
  footer: {
    width: '100%',
    maxWidth: 1240,
    alignSelf: 'center',
    paddingTop: 48,
    paddingHorizontal: 24,
    paddingBottom: 32,
    fontFamily: fonts.regular,
    fontSize: 12,
    color: colors.text3,
  },

  // Textos
  text: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  muted: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text2,
  },
  mono: {
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.text2,
  },
  link: {
    fontFamily: fonts.semibold,
    fontSize: 14,
    color: colors.accent,
  },

  // Cabeçalho da página
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 24,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  pageHeaderNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 26,
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text2,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  // Botões (pílula)
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  btnSm: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  btnText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  btnTextSm: {
    fontSize: 12,
  },
  primary: {
    backgroundColor: colors.accent,
    boxShadow: '0 4px 12px rgba(15, 143, 116, 0.25)',
  },
  primaryHover: {
    backgroundColor: colors.accentHover,
  },
  primaryText: {
    color: '#fff',
  },
  ghost: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  ghostHover: {
    borderColor: colors.accent,
  },
  ghostText: {
    color: colors.text2,
  },
  ghostTextHover: {
    color: colors.accent,
  },
  danger: {
    backgroundColor: 'rgba(224, 79, 79, 0.08)',
    borderColor: 'rgba(224, 79, 79, 0.25)',
  },
  dangerHover: {
    backgroundColor: colors.danger,
  },
  dangerText: {
    color: colors.danger,
  },
  dangerTextHover: {
    color: '#fff',
  },

  // Barra de busca e filtros
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  search: {
    flex: 1,
    maxWidth: 380,
    minWidth: 220,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 18,
    fontSize: 13,
  },
  filterSelect: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 9,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text,
    maxWidth: '100%',
  },

  // Tabelas
  tableCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: SHADOW,
  },
  tr: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  thead: {
    backgroundColor: colors.surface2,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  theadTop: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  th: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.text2,
  },
  row: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  rowSides: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  rowDivider: {
    borderBottomWidth: 1,
  },
  rowEven: {
    backgroundColor: '#fafcfb',
  },
  rowHover: {
    backgroundColor: colors.accentSoft,
  },
  rowLast: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  td: {
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  // Listas no celular: cada registro é um cartão
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 10,
    gap: 8,
    boxShadow: SHADOW,
  },
  cardField: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardLabel: {
    width: 92,
    fontFamily: fonts.semibold,
    fontSize: 12,
    color: colors.text3,
  },
  empty: {
    textAlign: 'center',
    fontFamily: fonts.regular,
    fontStyle: 'italic',
    fontSize: 14,
    color: colors.text3,
    padding: 40,
  },

  // Formulários
  formCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 32,
    boxShadow: SHADOW,
  },
  formCardNarrow: {
    padding: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
  },
  group: {
    gap: 6,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    color: colors.text,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 11,
    paddingHorizontal: 13,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    outlineWidth: 0,
  },
  inputFocus: {
    borderColor: colors.accent,
    boxShadow: '0 0 0 3px rgba(15, 143, 116, 0.10)',
  },
  textarea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  select: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 9,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  fieldValue: {
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 10,
    backgroundColor: colors.surface2,
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
    minHeight: 40,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderColor: colors.border,
  },

  // Título de seção com barrinha coral
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitleBar: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: colors.coral,
  },
  sectionTitleText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.accent,
  },
});
