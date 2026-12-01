import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Endereço da API do Django.
// No navegador é o próprio computador (localhost). No celular (Expo Go) usamos o IP
// do computador que está rodando o Expo, o mesmo que aparece no QR Code.
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0];
const API_HOST = Platform.OS !== 'web' && expoHost ? expoHost : 'localhost';
export const API_URL = `http://${API_HOST}:8000/api/`;

// Token de acesso à API (roteiro 13). O valor fica no arquivo .env.local,
// que não vai para o Git; veja o .env.example.
export const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN ?? '';

// Cabeçalho enviado em todas as chamadas à API
export const AUTH_HEADERS = { Authorization: `Token ${API_TOKEN}` };

// Chamada à API com limite de tempo: é o mesmo fetch do roteiro, mas se a API não
// responder em 30 segundos a chamada é cancelada e a tela mostra a mensagem de erro,
// em vez de ficar carregando para sempre. (30 s porque o banco na nuvem às vezes demora.)
const API_TIMEOUT = 30000;

export const apiFetch = (url: string, options: RequestInit = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(timer));
};

// Lê o JSON da resposta da API. Se a API respondeu com erro (ex.: 401 sem token),
// lança um erro para a tela cair no catch e mostrar a mensagem, em vez de quebrar.
export const readJson = async (res: Response) => {
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
};

// Monta a mensagem de erro da API (ex.: "crm: médico com este CRM já existe.")
export const errorMessage = (data: any, fallback: string) => {
  if (!data || typeof data !== 'object') return fallback;
  return Object.entries(data)
    .map(([k, v]) => `${k}: ${([] as any[]).concat(v).join(', ')}`)
    .join(' | ');
};

// Confere se a data está no formato AAAA-MM-DD
export const isValidDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

// Confere se a data/hora está no formato AAAA-MM-DD HH:MM
export const isValidDateTime = (value: string) => /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value);

// Converte a data/hora da API ("2026-11-27T09:30:00-03:00") para o campo ("2026-11-27 09:30")
export const toDateTimeInput = (value: string) => (value ? value.slice(0, 16).replace('T', ' ') : '');

// Mostra a data/hora no formato brasileiro (ex.: 27/11/2026, 09:30:00)
export const formatDateTime = (value: string) => (value ? new Date(value).toLocaleString('pt-BR') : '');

// Data da API (AAAA-MM-DD) no formato brasileiro (DD/MM/AAAA)
export const formatDate = (value: string) => {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value ?? '';
};

// Confere se o e-mail tem formato válido
export const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// ---------- Máscaras (formatam enquanto a pessoa digita) ----------

// CPF: 000.000.000-00
export const maskCpf = (value: string) => {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
};

// Telefone: (11) 9876-5432 ou (11) 98765-4321
export const maskPhone = (value: string) => {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

// Contato de emergência: "Nome (11) 98765-4321".
// O nome fica como foi digitado e só os números do final viram telefone.
export const maskContact = (value: string) => {
  const match = value.match(/^(.*?)([\d\s()-]*)$/);
  if (!match || !/\d/.test(match[2])) return value;
  const name = match[1].trimEnd();
  const phone = maskPhone(match[2]);
  return name ? `${name} ${phone}` : phone;
};

export const SEX_LABELS: Record<string, string> = { M: 'Masculino', F: 'Feminino', O: 'Outro' };

export const STATUS_LABELS: Record<string, string> = { AG: 'Agendada', AT: 'Em Atendimento', CO: 'Concluída', CA: 'Cancelada' };
