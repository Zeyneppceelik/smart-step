import { Bell, BellOff, CalendarDays, LogOut } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { dueText, longDate } from '../domain/dates';
import { greeting, motivation } from '../domain/today';
import type { Reminder, User } from '../domain/types';
import { sections, type Section } from './icons';
import { ProgressRing, Touch } from './motion';
import { Sheet } from './Sheet';
import { colors, tones, useLayout } from './theme';
import { Button, GradientCard, Heading, IconTile, Txt } from './ui';

const DAY_MS = 86_400_000;
const REMINDER_SECTION: Record<Reminder['type'], Section> = {
  task: 'tasks',
  item: 'items',
  routine: 'routines',
  product: 'products',
};

type Props = { user: User; reminders: Reminder[]; done: number; total: number };

export function Hero({ user, reminders, done, total }: Props) {
  const { compact } = useLayout();
  const [sheet, setSheet] = useState<'reminders' | 'profile' | null>(null);
  const now = new Date();
  const upcoming = reminders.filter((r) => Date.parse(r.remind_at) > now.getTime());
  const soon = upcoming.filter((r) => Date.parse(r.remind_at) - now.getTime() < DAY_MS).length;
  const close = () => setSheet(null);

  return (
    <GradientCard tone="violet">
      <View style={styles.top}>
        <View style={styles.date}>
          <CalendarDays size={16} color="#FFFFFF" />
          <Txt size={13} weight="medium" color="#FFFFFF">
            {longDate(now)}
          </Txt>
        </View>
        <View style={styles.grow} />
        <Touch
          accessibilityRole="button"
          accessibilityLabel={`Hatırlatmalar, 24 saat içinde ${soon}`}
          onPress={() => setSheet('reminders')}
          style={styles.round}
        >
          <Bell size={21} color="#FFFFFF" />
          {soon > 0 && (
            <View style={styles.count}>
              <Txt size={11} weight="bold">
                {soon > 9 ? '9+' : soon}
              </Txt>
            </View>
          )}
        </Touch>
        <Touch
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => setSheet('profile')}
          style={[styles.round, styles.avatar]}
        >
          <Txt weight="bold" size={17} color={tones.violet.main}>
            {initial(user.name)}
          </Txt>
        </Touch>
      </View>
      <View style={styles.main}>
        <View style={styles.grow}>
          <Heading size={compact ? 24 : 32} weight="bold" color="#FFFFFF">
            {greeting(now.getHours())}, {user.name}
          </Heading>
          <Txt size={compact ? 14 : 16} color="#FFFFFF">
            {motivation(done, total)}
          </Txt>
        </View>
        {total > 0 && (
          <ProgressRing
            value={done / total}
            size={compact ? 88 : 116}
            color="#FFFFFF"
            track="rgba(255,255,255,0.25)"
            label="Bugünkü ilerleme"
          >
            {(percent) => (
              <>
                <Txt size={compact ? 18 : 24} weight="bold" color="#FFFFFF">
                  %{percent}
                </Txt>
                <Txt size={12} weight="medium" color="#FFFFFF">
                  {done}/{total}
                </Txt>
              </>
            )}
          </ProgressRing>
        )}
      </View>
      {sheet === 'reminders' && <Reminders list={upcoming} onClose={close} />}
      {sheet === 'profile' && <Profile user={user} onClose={close} />}
    </GradientCard>
  );
}

const initial = (name: string) => [...name][0].replace('i', 'İ').toUpperCase();

function Reminders({ list, onClose }: { list: Reminder[]; onClose: () => void }) {
  return (
    <Sheet title="Yaklaşan hatırlatmalar" onClose={onClose}>
      {list.slice(0, 15).map((r, i) => {
        const { icon, tone } = sections[REMINDER_SECTION[r.type]];
        return (
          <View key={i} style={styles.reminder}>
            <IconTile icon={icon} color={tones[tone].main} background={tones[tone].soft} />
            <View style={styles.grow}>
              <Txt weight="semibold" size={14}>
                {r.title}
              </Txt>
              <Txt size={14} color={colors.muted}>
                {r.message}
              </Txt>
            </View>
            <Txt size={13} weight="medium" color={tones[tone].main}>
              {dueText(new Date(r.remind_at))}
            </Txt>
          </View>
        );
      })}
      {!list.length && (
        <View style={styles.none}>
          <IconTile icon={BellOff} color={tones.violet.main} background={tones.violet.soft} size={64} />
          <Txt color={colors.muted} style={styles.centerText}>
            Önümüzdeki 14 gün için planlanmış hatırlatma yok.
          </Txt>
        </View>
      )}
    </Sheet>
  );
}

function Profile({ user, onClose }: { user: User; onClose: () => void }) {
  const { signOut } = useAssistant();
  return (
    <Sheet title="Profil" onClose={onClose}>
      <View style={styles.none}>
        <View style={styles.bigAvatar}>
          <Txt size={34} weight="bold" color={tones.violet.main}>
            {initial(user.name)}
          </Txt>
        </View>
        <Heading>{user.name}</Heading>
        <Txt color={colors.muted}>{user.email}</Txt>
      </View>
      <Button kind="soft" tone="danger" icon={LogOut} label="Çıkış yap" onPress={signOut} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  centerText: { textAlign: 'center' },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  round: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  avatar: { backgroundColor: '#FFFFFF' },
  count: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFC24B',
  },
  main: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 18 },
  reminder: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  none: { alignItems: 'center', gap: 8, paddingVertical: 8 },
  bigAvatar: {
    width: 84,
    height: 84,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: tones.violet.soft,
  },
});
