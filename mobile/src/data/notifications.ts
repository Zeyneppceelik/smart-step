import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Reminder } from '../domain/types';

// iOS en fazla 64 bekleyen yerel bildirime izin verir.
const MAX_PENDING = 60;
const supported = Platform.OS !== 'web';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    // Android 13+ izin penceresi ancak bir kanal varsa açılır.
    await Notifications.setNotificationChannelAsync('normal', {
      name: 'Hatırlatmalar',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    await Notifications.setNotificationChannelAsync('high', {
      name: 'Önemli hatırlatmalar',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return current.canAskAgain && (await Notifications.requestPermissionsAsync()).granted;
}

async function replaceAll(reminders: Reminder[]): Promise<boolean> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!(await ensurePermission())) return false;
  const upcoming = reminders.filter((r) => Date.parse(r.remind_at) > Date.now());
  for (const r of upcoming.slice(0, MAX_PENDING)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.message },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(r.remind_at),
        channelId: r.priority,
      },
    });
  }
  return true;
}

// Üst üste gelen yenilemeler birbirinin bildirimlerini çoğaltmasın diye sıraya alınır.
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const next = queue.then(job);
  queue = next.catch(() => undefined);
  return next;
}

/** Cihazdaki bildirimleri verilen listeyle değiştirir. İzin yoksa false döner. */
export const syncNotifications = (reminders: Reminder[]): Promise<boolean> =>
  supported ? enqueue(() => replaceAll(reminders)) : Promise.resolve(true);

export const clearNotifications = (): Promise<void> =>
  supported
    ? enqueue(() => Notifications.cancelAllScheduledNotificationsAsync())
    : Promise.resolve();
