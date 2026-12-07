import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Onde o token fica guardado entre uma abertura do app e outra:
// - celular: SecureStore (Keychain no iOS, Keystore no Android), criptografado pelo sistema;
// - navegador: localStorage (o SecureStore não existe na web).
const TOKEN_KEY = 'vitacare.token';
const USER_KEY = 'vitacare.username';

const isWeb = Platform.OS === 'web';

// localStorage só existe no navegador
type WebStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
};
const webStorage = (): WebStorage | undefined => (globalThis as any).localStorage;

const getItem = async (key: string): Promise<string | null> => {
  if (isWeb) {
    try {
      return webStorage()?.getItem(key) ?? null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
};

const setItem = async (key: string, value: string) => {
  if (isWeb) {
    try {
      webStorage()?.setItem(key, value);
    } catch {
      // navegador sem armazenamento (ex.: aba anônima bloqueada): o login vale só nesta sessão
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
};

const removeItem = async (key: string) => {
  if (isWeb) {
    try {
      webStorage()?.removeItem(key);
    } catch {
      // nada a fazer
    }
    return;
  }
  await SecureStore.deleteItemAsync(key);
};

export type StoredSession = { token: string; username: string };

export const loadSession = async (): Promise<StoredSession | null> => {
  const [token, username] = await Promise.all([getItem(TOKEN_KEY), getItem(USER_KEY)]);
  return token ? { token, username: username ?? '' } : null;
};

export const saveSession = async ({ token, username }: StoredSession) => {
  await Promise.all([setItem(TOKEN_KEY, token), setItem(USER_KEY, username)]);
};

export const clearSession = async () => {
  await Promise.all([removeItem(TOKEN_KEY), removeItem(USER_KEY)]);
};
