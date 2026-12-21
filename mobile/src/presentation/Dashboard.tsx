import { useRouter } from 'expo-router';
import { CircleCheckBig, Lightbulb, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant, type Data } from '../application/AssistantProvider';
import { api } from '../data/api';
import { dayNote, greeting, summarize } from '../domain/today';
import type { Habit, HabitKind, Product, Suggestion, Task } from '../domain/types';
import { Hero } from './Hero';
import { sections } from './icons';
import { Bump, Reveal } from './motion';
import { HabitRow, ProductRow, TaskRow } from './rows';
import { SampleButton, isEmptyAccount } from './samples';
import { colors, radius, shadow, useLayout, type Tone } from './theme';
import { Button, Empty, Panel, Press, Tile, Txt } from './ui';
import type { Fx } from './web';

export type Form =
  | { type: 'task'; task?: Task }
  | { type: 'habit'; kind: HabitKind; habit?: Habit }
  | { type: 'product'; product?: Product };

type PanelProps<T> = { list: T[]; open: (form: Form) => void };

/** Kartlar yukarıdan aşağı sırayla yerine oturur. */
const step = (i: number) => 50 + i * 60;

export function Dashboard({ data, open }: { data: Data; open: (form: Form) => void }) {
  const { twoColumns } = useLayout();
  const now = new Date();
  const day = summarize(data, now);

  const panels = [
    <TasksPanel key="tasks" list={day.tasks} open={open} />,
    <ItemsPanel key="items" list={day.items} open={open} />,
    <RoutinesPanel key="routines" list={day.routines} open={open} />,
    <ProductsPanel key="products" list={day.products} open={open} />,
  ];

  return (
    <>
      <Reveal delay={step(0)}>
        <Hero title={`${greeting(now.getHours())}, ${data.user.name}`} text={dayNote(day, now)}>
          {isEmptyAccount(data) && (
            <View style={styles.samples}>
              <Txt size={14} color={colors.muted} style={styles.samplesText}>
                Hesabın boş. Örnek kayıtlarla başlayıp sonra düzenleyebilirsin.
              </Txt>
              <SampleButton />
            </View>
          )}
        </Hero>
      </Reveal>
      <Metrics day={day} />
      {twoColumns
        ? [0, 2].map((first) => (
            <View key={first} style={styles.pair}>
              {panels.slice(first, first + 2).map((panel, i) => (
                <Reveal key={i} delay={step(first + i + 2)} style={styles.half}>
                  {panel}
                </Reveal>
              ))}
            </View>
          ))
        : panels.map((panel, i) => (
            <Reveal key={i} delay={step(i + 2)}>
              {panel}
            </Reveal>
          ))}
      {data.suggestions.length > 0 && (
        <Reveal delay={step(6)}>
          <Suggestions list={data.suggestions} habits={data.habits} />
        </Reveal>
      )}
    </>
  );
}

const doneCount = (habits: Habit[]) => habits.filter((h) => h.done_today).length;

type Metric = { path: string; label: string; value: number; icon: LucideIcon; tone: Tone; fx: Fx };

/** Günün dört sayısı; her kart ilgili sayfaya götürür. */
function Metrics({ day }: { day: ReturnType<typeof summarize> }) {
  const router = useRouter();
  const { compact, twoColumns } = useLayout();
  const metrics: Metric[] = [
    { ...sections.tasks, path: '/tasks', label: 'Bugünkü görev', value: day.tasks.length - day.doneTasks },
    { path: '/tasks', label: 'Tamamlanan görev', value: day.doneTasks, icon: CircleCheckBig, tone: 'mint', fx: 'sun' },
    { ...sections.items, path: '/items', label: 'Alınacak eşya', value: day.items.length - doneCount(day.items) },
    { ...sections.products, path: '/products', label: 'Tarihi yaklaşan', value: day.products.length },
  ];
  return (
    <View style={styles.metrics}>
      {metrics.map((m, i) => (
        <Reveal key={m.label} delay={step(1) + i * 60} style={twoColumns ? styles.metricWide : styles.metricHalf}>
          <Press
            accessibilityRole="link"
            accessibilityLabel={`${m.label}: ${m.value}`}
            lift="card"
            activeColor={colors.surface}
            onPress={() => router.navigate(m.path)}
            style={[styles.metric, compact && styles.metricCompact]}
          >
            <View style={styles.metricTop}>
              <Tile icon={m.icon} tone={m.tone} fx={m.fx} />
              <Bump value={m.value}>
                <Txt weight="monoBold" size={compact ? 22 : 26}>
                  {m.value}
                </Txt>
              </Bump>
            </View>
            <Txt size={13} color={colors.muted}>
              {m.label}
            </Txt>
          </Press>
        </Reveal>
      ))}
    </View>
  );
}

function TasksPanel({ list, open }: PanelProps<Task>) {
  const done = list.filter((t) => t.completed_at).length;
  return (
    <Panel
      {...sections.tasks}
      title="Bugünün görevleri"
      badge={`${done} / ${list.length}`}
      footer="Zamanı gelince hatırlatılır"
      add={{ label: 'Görev ekle', onPress: () => open({ type: 'task' }) }}
    >
      {list.map((t) => (
        <TaskRow key={t.id} task={t} onEdit={() => open({ type: 'task', task: t })} />
      ))}
      {!list.length && <Empty text="Bugün için görev yok." />}
    </Panel>
  );
}

function ItemsPanel({ list, open }: PanelProps<Habit>) {
  return (
    <Panel
      {...sections.items}
      title="Yanıma almalıyım"
      badge={`${doneCount(list)} hazır`}
      footer="Evden çıkmadan önce kontrol et"
      add={{ label: 'Eşya ekle', kind: 'secondary', onPress: () => open({ type: 'habit', kind: 'item' }) }}
      grid
    >
      {list.map((h) => (
        <HabitRow key={h.id} half habit={h} onEdit={() => open({ type: 'habit', kind: 'item', habit: h })} />
      ))}
      {!list.length && <Empty text="Bugün alınacak eşya yok." />}
    </Panel>
  );
}

function RoutinesPanel({ list, open }: PanelProps<Habit>) {
  return (
    <Panel
      {...sections.routines}
      title="Günlük rutinlerim"
      badge={`${doneCount(list)} / ${list.length} tamam`}
      footer="Küçük adımlar, kalıcı düzen"
      add={{ label: 'Rutin ekle', kind: 'secondary', onPress: () => open({ type: 'habit', kind: 'routine' }) }}
    >
      {list.map((h) => (
        <HabitRow key={h.id} habit={h} onEdit={() => open({ type: 'habit', kind: 'routine', habit: h })} />
      ))}
      {!list.length && <Empty text="Bugün için rutin yok." />}
    </Panel>
  );
}

function ProductsPanel({ list, open }: PanelProps<Product>) {
  return (
    <Panel
      {...sections.products}
      title="Tarihi yaklaşan ürünler"
      badge={`${list.length} uyarı`}
      footer="İsrafı önlemek için erken hatırlatılır"
      add={{ label: 'Ürün ekle', kind: 'secondary', onPress: () => open({ type: 'product' }) }}
    >
      {list.map((p) => (
        <ProductRow key={p.id} product={p} onEdit={() => open({ type: 'product', product: p })} />
      ))}
      {!list.length && <Empty text="Tarihi yaklaşan ürün yok." />}
    </Panel>
  );
}

function Suggestions({ list, habits }: { list: Suggestion[]; habits: Habit[] }) {
  return (
    <Panel title="Öneriler" icon={Lightbulb} tone="peach" fx="bob">
      {list.map((s) => (
        <SuggestionRow
          key={`${s.type}-${s.habit_id}`}
          suggestion={s}
          habit={habits.find((h) => h.id === s.habit_id)}
        />
      ))}
    </Panel>
  );
}

function SuggestionRow({ suggestion, habit }: { suggestion: Suggestion; habit?: Habit }) {
  const { run } = useAssistant();
  const [busy, setBusy] = useState(false);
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
    <View style={styles.suggestion}>
      <Txt size={14} style={styles.suggestionText}>
        {suggestion.message}
      </Txt>
      {habit && time && (
        <Button small kind="outline" label={`Saati ${time.slice(0, 5)} yap`} busy={busy} onPress={accept} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  samples: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  samplesText: { flexShrink: 1 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  metricWide: { flex: 1 },
  metricHalf: { flexGrow: 1, flexBasis: '40%' },
  metric: {
    gap: 8,
    padding: 24,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    boxShadow: shadow.soft,
  },
  metricCompact: { padding: 16 },
  metricTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  half: { flex: 1 },
  pair: { flexDirection: 'row', gap: 24, alignItems: 'stretch' },
  suggestion: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.tint,
  },
  suggestionText: { flexGrow: 1, flexShrink: 1, flexBasis: 200 },
});
