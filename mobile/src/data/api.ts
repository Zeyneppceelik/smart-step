import Constants from 'expo-constants';

import type {
  Habit,
  HabitInput,
  Product,
  ProductInput,
  ProductStatus,
  Reminder,
  Suggestion,
  Task,
  TaskInput,
  User,
} from '../domain/types';

// Telefonda "localhost" telefonun kendisidir; bu yüzden Expo sunucusunun adresi kullanılır.
const devHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${devHost}:8000`;
const TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let token: string | null = null;
export const setToken = (value: string | null) => {
  token = value;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  let response: Response;
  let text: string;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      signal: abort.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    text = await response.text();
  } catch {
    throw new ApiError(0, 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.');
  } finally {
    clearTimeout(timer);
  }
  if (response.ok) return (text ? JSON.parse(text) : undefined) as T;
  throw new ApiError(response.status, errorMessage(response.status, text));
}

function errorMessage(status: number, text: string): string {
  if (status === 422) return 'Girdiğin bilgiler geçerli değil, kontrol edip tekrar dene.';
  try {
    const { detail } = JSON.parse(text);
    if (typeof detail === 'string') return detail;
  } catch {
    // JSON olmayan sunucu hatası
  }
  return 'Sunucuda bir sorun oluştu. Biraz sonra tekrar dene.';
}

type Token = { token: string };

export const api = {
  login: (email: string, password: string) =>
    request<Token>('POST', '/auth/login', { email, password }),
  register: (body: { email: string; password: string; name: string; timezone?: string }) =>
    request<Token>('POST', '/auth/register', body),
  me: () => request<User>('GET', '/auth/me'),
  saveProfile: (body: Pick<User, 'name' | 'timezone'>) => request('PUT', '/auth/me', body),
  addSamples: () => request('POST', '/assistant/samples'),

  tasks: () => request<Task[]>('GET', '/tasks'),
  saveTask: (body: TaskInput, id?: number) =>
    id ? request('PUT', `/tasks/${id}`, body) : request('POST', '/tasks', body),
  setTaskDone: (id: number, done: boolean) => request('PUT', `/tasks/${id}/done`, { done }),
  deleteTask: (id: number) => request('DELETE', `/tasks/${id}`),

  habits: () => request<Habit[]>('GET', '/habits'),
  saveHabit: (body: HabitInput, id?: number) =>
    id ? request('PUT', `/habits/${id}`, body) : request('POST', '/habits', body),
  setHabitDone: (id: number, done: boolean) => request('PUT', `/habits/${id}/today`, { done }),
  deleteHabit: (id: number) => request('DELETE', `/habits/${id}`),

  products: () => request<Product[]>('GET', '/products'),
  saveProduct: (body: ProductInput, id?: number) =>
    id ? request('PUT', `/products/${id}`, body) : request('POST', '/products', body),
  setProductStatus: (id: number, status: ProductStatus) =>
    request('PUT', `/products/${id}/status`, { status }),
  deleteProduct: (id: number) => request('DELETE', `/products/${id}`),

  // Uygulama her açıldığında yenilenir; 14 gün açılmasa da bildirimler sürer.
  reminders: () => request<Reminder[]>('GET', '/assistant/reminders?days=14'),
  suggestions: () => request<Suggestion[]>('GET', '/assistant/suggestions'),
};
