import { useRouter } from 'expo-router';
import { Bell, LogOut, Settings, Smartphone } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { clock, longDate, shortDay } from '../domain/dates';
import type { Reminder, User } from '../domain/types';
import { Logo } from './Logo';
import { canPreviewPhone } from './PhonePreview';
import { Popover } from './Sheet';
import { colors, useLayout } from './theme';
import { Button, Icon, Press, Row, Txt } from './ui';

const DAY_MS = 86_400_000;
const MAX_LISTED = 20;

/** Tarih, hatırlatmalar ve profil. Bu üçü yalnızca burada bulunur. */
export function TopBar({ onPreviewPhone }: { onPreviewPhone: () => void }) {
  const { data } = useAssistant();
  const { top } = useSafeAreaInsets();
  const { sidebar } = useLayout();
  const [open, setOpen] = useState<'reminders' | 'profile' | null>(null);
  const now = new Date();
  const upcoming = (data?.reminders ?? []).filter((r) => Date.parse(r.remind_at) > now.getTime());
  const soon = upcoming.filter((r) => Date.parse(r.remind_at) - now.getTime() < DAY_MS).length;
  const close = () => setOpen(null);

  return (
    <View style={[styles.bar, { paddingTop: top, height: 52 + top }, sidebar && styles.barWide]}>
      <View style={styles.grow}>
        {sidebar ? (
          <Txt size={14} color={colors.muted}>
            {longDate(now)}
          </Txt>
        ) : (
          <Logo />
        )}
      </View>
      {canPreviewPhone && sidebar && (
        <Button small kind="quiet" icon={Smartphone} label="Mobil görünüm" onPress={onPreviewPhone} />
      )}
      <Press
        accessibilityRole="button"
        accessibilityLabel={`Hatırlatmalar, 24 saat içinde ${soon}`}
        onPress={() => setOpen('reminders')}
        style={styles.action}
      >
        <Icon as={Bell} size={19} />
        {soon > 0 && (
          <Txt size={13} weight="medium" color={colors.muted}>
            {soon}
          </Txt>
        )}
      </Press>
      {data && (
        <Press
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => setOpen('profile')}
          style={styles.action}
        >
          <View style={styles.avatar}>
            <Txt size={13} weight="semibold">
              {initial(data.user.name)}
            </Txt>
          </View>
          {sidebar && (
            <Txt size={14} weight="medium">
              {data.user.name}
            </Txt>
          )}
        </Press>
      )}
      {open === 'reminders' && <Reminders list={upcoming} onClose={close} />}
      {open === 'profile' && data && <Profile user={data.user} onClose={close} />}
    </View>
  );
}

const initial = (name: string) => [...name][0].replace('i', 'İ').toUpperCase();

function Reminders({ list, onClose }: { list: Reminder[]; onClose: () => void }) {
  return (
    <Popover title="Yaklaşan hatırlatmalar" onClose={onClose}>
      {list.slice(0, MAX_LISTED).map((r, i) => {
        const at = new Date(r.remind_at);
        return <Row key={i} when={shortDay(at)} whenDetail={clock(at)} title={r.message} detail={r.title} />;
      })}
      {!list.length && (
        <Txt size={14} color={colors.muted} style={styles.none}>
          Önümüzdeki 14 gün için hatırlatma yok.
        </Txt>
      )}
    </Popover>
  );
}

function Profile({ user, onClose }: { user: User; onClose: () => void }) {
  const router = useRouter();
  const { signOut } = useAssistant();
  const { sidebar } = useLayout();
  const openSettings = () => {
    onClose();
    router.navigate('/settings');
  };
  return (
    <Popover title={user.name} onClose={onClose}>
      <View style={styles.profile}>
        <Txt size={14} color={colors.muted}>
          {user.email}
        </Txt>
        <Button
          kind="outline"
          icon={Settings}
          label={sidebar ? 'Profili düzenle' : 'Ayarlar'}
          onPress={openSettings}
        />
        {/* Geniş ekranda çıkış sol menüde durur. */}
        {!sidebar && <Button kind="quiet" icon={LogOut} label="Çıkış" onPress={signOut} />}
      </View>
    </Popover>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 14,
    paddingRight: 6,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  barWide: { paddingLeft: 28, paddingRight: 20 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minWidth: 42,
    height: 40,
    borderRadius: 6,
    paddingHorizontal: 9,
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: colors.hover,
    alignItems: 'center',
    justifyContent: 'center',
  },
  none: { paddingHorizontal: 16, paddingVertical: 12 },
  profile: { gap: 12, paddingHorizontal: 16, paddingBottom: 16 },
});
