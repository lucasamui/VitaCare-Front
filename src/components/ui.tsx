import { useWindowDimensions } from 'react-native';
import { WEB_ZOOM } from '../styles';

// Tela larga (computador) ou estreita (celular)
// (divide pelo zoom para considerar o espaço que sobra depois de aumentar a página)
export const useWide = () => useWindowDimensions().width / WEB_ZOOM > 900;

// Tela de celular: menu lateral (Drawer) no lugar do menu superior e listas em cartões
export const useMobile = () => useWindowDimensions().width / WEB_ZOOM < 640;
