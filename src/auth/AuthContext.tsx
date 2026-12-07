import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiFetch, SERVER_URL, setAuthToken, setUnauthorizedHandler } from '../constants';
import { clearSession, loadSession, saveSession } from './tokenStorage';

type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthContextValue = {
  status: Status;
  username: string;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Guarda o estado do login e coloca/remove o token no cabeçalho das chamadas à API
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [username, setUsername] = useState('');

  const logout = useCallback(async () => {
    setAuthToken(null);
    setUsername('');
    setStatus('signedOut');
    await clearSession();
  }, []);

  // ao abrir o app, recupera a sessão salva (se houver)
  useEffect(() => {
    loadSession()
      .then((session) => {
        if (session) {
          setAuthToken(session.token);
          setUsername(session.username);
          setStatus('signedIn');
        } else {
          setStatus('signedOut');
        }
      })
      .catch(() => setStatus('signedOut'));
  }, []);

  // se a API responder 401 (token inválido), volta para a tela de login
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(async (user: string, password: string) => {
    let res: Response;
    try {
      res = await apiFetch(`${SERVER_URL}token-autenticacao/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user, password }),
      });
    } catch {
      throw new Error('Não foi possível conectar à API. Verifique se o servidor está rodando.');
    }
    if (res.status === 400) throw new Error('Usuário ou senha inválidos.');
    if (!res.ok) throw new Error(`Erro ao entrar (API ${res.status}).`);

    const { token } = await res.json();
    setAuthToken(token);
    await saveSession({ token, username: user });
    setUsername(user);
    setStatus('signedIn');
  }, []);

  const value = useMemo(() => ({ status, username, login, logout }), [status, username, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth precisa estar dentro do AuthProvider');
  return ctx;
};
