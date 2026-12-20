import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import { daysUntil, dueText, isoDate, longDate } from '../../domain/dates';
import type { Habit, Suggestion } from '../../domain/types';
import { habitDetail } from '../../presentation/HabitsScreen';
import { ProductRow } from '../../presentation/ProductRow';
import { colors } from '../../presentation/theme';
import { Banner, Button, Empty, IconButton, Row, Screen, Section } from '../../presentation/ui';

const SOON_DAYS = 3;

export default function Today() {
  const { data, run, signOut, notificationsOff } = useAssistant();
  const router = useRouter();
  const now = new Date();
  const today = isoDate(now);

  const habits = (data?.habits ?? []).filter((h) => h.today);
  const tasks = (data?.tasks ?? []).filter((t) =>
    t.completed_at
      ? isoDate(new Date(t.completed_at)) === today
      : !!t.due_at && daysUntil(isoDate(new Date(t.due_at)), now) <= 0,
  );
  const products = (data?.products ?? []).filter(
    (p) => p.status === 'active' && daysUntil(p.expires_on, now) <= SOON_DAYS,
  );
  const total = habits.length + tasks.length;
  const done = habits.filter((h) => h.done_today).length + tasks.filter((t) => t.completed_at).length;

  const habitRow = (h: Habit) => (
    <Row
      key={h.id}
      title={h.title}
      detail={habitDetail(h)}
      done={h.done_today}
      onToggle={() => run(() => api.setHabitDone(h.id, !h.done_today))}
    />
  );
  const items = habits.filter((h) => h.kind === 'item');
  const routines = habits.filter((h) => h.kind === 'routine');

  return (
    <Screen
      title={data ? `Merhaba ${data.user.name}` : 'Bugün'}
      subtitle={longDate(now)}
      action={<IconButton icon="log-out-outline" label="Çıkış yap" color={colors.muted} onPress={signOut} />}
    >
      {notificationsOff && (
        <Banner tone="warning" text="Bildirimler kapalı. Hatırlatma alabilmek için telefon ayarlarından Smart Step bildirimlerine izin ver." />
      )}
      {total > 0 && <Progress done={done} total={total} />}
      {data?.suggestions.map((s) => <SuggestionCard key={`${s.type}-${s.habit_id}`} suggestion={s} />)}

      {items.length > 0 && <Section title="Yanına al">{items.map(habitRow)}</Section>}
      {routines.length > 0 && <Section title="Rutinler">{routines.map(habitRow)}</Section>}
      {tasks.length > 0 && (
        <Section title="Görevler">
          {tasks.map((t) => {
            const due = t.due_at ? new Date(t.due_at) : null;
            const late = !t.completed_at && !!due && due < now;
            return (
              <Row
                key={t.id}
                title={t.title}
                detail={due ? (late ? `Gecikti: ${dueText(due)}` : dueText(due)) : undefined}
                tone={late ? 'danger' : undefined}
                done={!!t.completed_at}
                onToggle={() => run(() => api.setTaskDone(t.id, !t.completed_at))}
              />
            );
          })}
        </Section>
      )}
      {products.length > 0 && (
        <Section title="Son kullanma tarihi yaklaşanlar">
          {products.map((p) => <ProductRow key={p.id} product={p} />)}
        </Section>
      )}
      {total === 0 && products.length === 0 && (
        <Section title="Bugün için bir şey yok">
          <Empty text="Bir görev, yanına alacağın bir eşya veya buzdolabındaki bir ürünü ekleyerek başla." />
          <Button tone="plain" label="Görev ekle" onPress={() => router.navigate('/tasks')} />
          <Button tone="plain" label="Eşya ekle" onPress={() => router.navigate('/items')} />
          <Button tone="plain" label="Ürün ekle" onPress={() => router.navigate('/products')} />
        </Section>
      )}
    </Screen>
  );
}

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <View style={styles.progress}>
      <Text style={styles.progressText}>
        {done === total ? 'Bugünün hepsi tamam' : `${total} işten ${done} tanesi tamam`}
      </Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${(done / total) * 100}%` }]} />
      </View>
    </View>
  );
}

function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const { data, run } = useAssistant();
  const [busy, setBusy] = useState(false);
  const habit = data?.habits.find((h) => h.id === suggestion.habit_id);
  const time = suggestion.new_time;
  const accept = async () => {
    if (!habit || !time) return;
    setBusy(true);
    await run(() =>
      api.saveHabit({ kind: habit.kind, title: habit.title, days: habit.days, time }, habit.id),
    );
    setBusy(false);
  };
  return (
    <Banner text={suggestion.message}>
      {habit && time && (
        <Button tone="plain" label={`Saati ${time.slice(0, 5)} yap`} busy={busy} onPress={accept} />
      )}
    </Banner>
  );
}

const styles = StyleSheet.create({
  progress: { gap: 8 },
  progressText: { fontSize: 16, fontWeight: '600', color: colors.ink },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.primary },
});
