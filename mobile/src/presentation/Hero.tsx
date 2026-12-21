import { useRouter } from 'expo-router';
import { Bell, CalendarDays, LogOut, Plus, Settings, Smartphone, type LucideIcon } from 'lucide-react-native';
import { useContext, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { useAssistant } from '../application/AssistantProvider';
import { clock, longDate, shortDay } from '../domain/dates';
import type { Reminder, User } from '../domain/types';
import { Logo } from './Logo';
import { PreviewContext } from './PhonePreview';
import { Popover } from './Sheet';
import { colors, radius, useLayout } from './theme';
import { Button, Icon, IconButton, Press, Row, Txt } from './ui';
import { fx } from './web';

const DAY_MS = 86_400_000;
const MAX_LISTED = 20;

/**
 * Her sayfanın üstündeki adaçayı kart: tarih, hatırlatmalar, profil,
 * sayfa başlığı ve varsa sayfanın ana eylemi.
 */
export function Hero(props: {
  title: string;
  text?: string;
  action?: { label: string; onPress: () => void; icon?: LucideIcon };
  children?: ReactNode;
}) {
  const { compact } = useLayout();
  return (
    <View style={[styles.hero, compact && styles.heroCompact]}>
      <Shapes />
      <View style={styles.top}>
        <View style={styles.datePill}>
          <Icon as={CalendarDays} size={15} color={colors.primary} />
          <Txt size={12} weight="mono" color={colors.ink}>
            {longDate(new Date())}
          </Txt>
        </View>
        <Actions />
      </View>
      <View style={[styles.titleRow, compact && styles.titleRowCompact]}>
        <View style={[styles.titleText, compact && styles.titleTextCompact]}>
          <Txt
            accessibilityRole="header"
            weight="display"
            size={compact ? 30 : 40}
            color={colors.onHero}
          >
            {props.title}
          </Txt>
          {!!props.text && (
            <Txt size={14} color={colors.muted} style={styles.text}>
              {props.text}
            </Txt>
          )}
        </View>
        {props.action && (
          <Button icon={props.action.icon ?? Plus} label={props.action.label} onPress={props.action.onPress} />
        )}
      </View>
      {props.children}
    </View>
  );
}

/** Sağ üstte yavaşça süzülen iki yuvarlak. */
function Shapes() {
  return (
    <View pointerEvents="none" style={styles.shapes} aria-hidden>
      <View {...fx('float')} style={styles.shapeA}>
        <Svg width={144} height={144}>
          <Circle cx={72} cy={72} r={72} fill={colors.heroShape} opacity={0.4} />
        </Svg>
      </View>
      <View {...fx('float', 2)} style={styles.shapeB}>
        <Svg width={88} height={88}>
          <Circle cx={44} cy={44} r={44} fill={colors.heroShape} opacity={0.4} />
        </Svg>
      </View>
    </View>
  );
}

function Actions() {
  const { data } = useAssistant();
  const { sidebar } = useLayout();
  const previewPhone = useContext(PreviewContext);
  const [open, setOpen] = useState<'reminders' | 'profile' | null>(null);
  const now = new Date().getTime();
  const upcoming = (data?.reminders ?? []).filter((r) => Date.parse(r.remind_at) > now);
  const soon = upcoming.filter((r) => Date.parse(r.remind_at) - now < DAY_MS).length;
  const close = () => setOpen(null);

  return (
    <View style={styles.actions}>
      {previewPhone && sidebar && (
        <IconButton round icon={Smartphone} label="Mobil görünüm" onPress={previewPhone} />
      )}
      <View>
        <IconButton
          round
          fx="swing"
          icon={Bell}
          label={`Hatırlatmalar, 24 saat içinde ${soon}`}
          onPress={() => setOpen('reminders')}
        />
        {soon > 0 && <View {...fx('pulse')} style={styles.dot} />}
      </View>
      {data && (
        <Press
          accessibilityRole="button"
          accessibilityLabel="Profil"
          lift="button"
          onPress={() => setOpen('profile')}
          activeColor={colors.tint}
          style={styles.avatar}
        >
          <Txt size={14} weight="semibold" color={colors.primary}>
            {initial(data.user.name)}
          </Txt>
        </Press>
      )}
      {open === 'reminders' && <Reminders list={upcoming} onClose={close} />}
      {open === 'profile' && data && <Profile user={data.user} onClose={close} />}
    </View>
  );
}

export const initial = (name: string) => [...name][0].replace('i', 'İ').toUpperCase();

function Reminders({ list, onClose }: { list: Reminder[]; onClose: () => void }) {
  return (
    <Popover title="Yaklaşan hatırlatmalar" onClose={onClose}>
      {list.slice(0, MAX_LISTED).map((r, i) => {
        const at = new Date(r.remind_at);
        return <Row key={i} when={`${shortDay(at)} ${clock(at)}`} title={r.message} detail={r.title} />;
      })}
      {!list.length && (
        <Txt size={14} color={colors.muted}>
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
      <Txt size={14} color={colors.muted}>
        {user.email}
      </Txt>
      <Button kind="outline" icon={Settings} label={sidebar ? 'Profili düzenle' : 'Ayarlar'} onPress={openSettings} />
      {/* Geniş ekranda çıkış yan menüde durur. */}
      {!sidebar && <Button kind="quiet" icon={LogOut} label="Çıkış" onPress={signOut} />}
    </Popover>
  );
}

/** Dar ekranda yan menü olmadığı için marka üstte durur. */
export function MobileBar() {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.mobileBar, { paddingTop: top + 10 }]}>
      <Logo small />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 24,
    padding: 32,
    borderRadius: radius.panel,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.hero,
    overflow: 'hidden',
  },
  heroCompact: { padding: 20, gap: 18 },
  shapes: { position: 'absolute', top: -32, right: -24, width: 208, height: 208 },
  shapeA: { position: 'absolute', top: 10, left: 46 },
  shapeB: { position: 'absolute', top: 100, left: 16 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.warning,
    pointerEvents: 'none',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  titleRowCompact: { flexDirection: 'column', alignItems: 'flex-start' },
  titleText: { flex: 1, gap: 6 },
  text: { maxWidth: 620 },
  titleTextCompact: { flex: 0, alignSelf: 'stretch' },
  mobileBar: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});
