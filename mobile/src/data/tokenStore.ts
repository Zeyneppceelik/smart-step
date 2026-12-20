import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'smartstep.token';

// SecureStore web'i desteklemez; web yalnızca geliştirme önizlemesi içindir.
const web = Platform.OS === 'web';

export const tokenStore = {
  get: async () => (web ? localStorage.getItem(KEY) : SecureStore.getItemAsync(KEY)),
  set: async (token: string) =>
    web ? localStorage.setItem(KEY, token) : SecureStore.setItemAsync(KEY, token),
  clear: async () => (web ? localStorage.removeItem(KEY) : SecureStore.deleteItemAsync(KEY)),
};
