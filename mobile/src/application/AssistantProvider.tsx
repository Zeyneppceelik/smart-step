import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AppState } from 'react-native';

import { ApiError, api, setToken } from '../data/api';
import { clearNotifications, syncNotifications } from '../data/notifications';
import { tokenStore } from '../data/tokenStore';
import type { Habit, Product, Reminder, Suggestion, Task, User } from '../domain/types';

export type Data = {
  user: User;
  tasks: Task[];
  habits: Habit[];
  products: Product[];
  suggestions: Suggestion[];
  reminders: Reminder[];
};

type Assistant = {
  session: 'loading' | 'signedOut' | 'signedIn';
  data: Data | null;
  error: string | null;
  notificationsOff: boolean;
  signIn: (getToken: () => Promise<{ token: string }>) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  /** Değişikliği sunucuya yazar ve her şeyi yeniler. Başarısızsa false döner. */
  run: (change: () => Promise<unknown>) => Promise<boolean>;
};

const Context = createContext<Assistant | null>(null);

const messageOf = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Beklenmeyen bir sorun oluştu. Tekrar dene.';

export function AssistantProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Assistant['session']>('loading');
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notificationsOff, setNotificationsOff] = useState(false);
  const latest = useRef(0); // eski isteğin yanıtı yenisini ezmesin

  const signOut = useCallback(async () => {
    latest.current++;
    setToken(null);
    setData(null);
    setError(null);
    setSession('signedOut');
    await Promise.allSettled([tokenStore.clear(), clearNotifications()]);
  }, []);

  const fail = useCallback(
    async (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) await signOut();
      else setError(messageOf(e));
    },
    [signOut],
  );

  const refresh = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const [user, tasks, habits, products, suggestions, reminders] = await Promise.all([
        api.me(),
        api.tasks(),
        api.habits(),
        api.products(),
        api.suggestions(),
        api.reminders(),
      ]);
      if (turn !== latest.current) return;
      setData({ user, tasks, habits, products, suggestions, reminders });
      setError(null);
      syncNotifications(reminders)
        .then((granted) => setNotificationsOff(!granted))
        .catch(() => setNotificationsOff(true));
    } catch (e) {
      if (turn === latest.current) await fail(e);
    }
  }, [fail]);

  const run = useCallback(
    async (change: () => Promise<unknown>) => {
      try {
        await change();
      } catch (e) {
        await fail(e);
        return false;
      }
      await refresh();
      return true;
    },
    [fail, refresh],
  );

  const signIn = useCallback(
    async (getToken: () => Promise<{ token: string }>) => {
      const { token } = await getToken();
      await tokenStore.set(token);
      setToken(token);
      setSession('signedIn');
      await refresh();
    },
    [refresh],
  );

  useEffect(() => {
    tokenStore
      .get()
      .catch(() => null)
      .then((token) => {
        setToken(token);
        setSession(token ? 'signedIn' : 'signedOut');
        if (token) refresh();
      });
  }, [refresh]);

  // Uygulama ertesi gün öne getirildiğinde "bugün" listesi güncellensin.
  useEffect(() => {
    if (session !== 'signedIn') return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [session, refresh]);

  const value = useMemo(
    () => ({ session, data, error, notificationsOff, signIn, signOut, refresh, run }),
    [session, data, error, notificationsOff, signIn, signOut, refresh, run],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAssistant(): Assistant {
  const value = useContext(Context);
  if (!value) throw new Error('useAssistant, AssistantProvider içinde kullanılmalı');
  return value;
}
