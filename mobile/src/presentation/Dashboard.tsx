import { useRouter } from 'expo-router';
import { Lightbulb } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant, type Data } from '../application/AssistantProvider';
import { api } from '../data/api';
import { dayNote, greeting, isLate, summarize } from '../domain/today';
import type { Habit, HabitKind, Product, Suggestion, Task } from '../domain/types';
import { sections } from './icons';
import { Reveal } from './motion';
import { HabitRow, ProductRow, TaskRow } from './rows';
import { SampleButton, isEmptyAccount } from './samples';
import { colors, radius, useLayout } from './theme';
import { Button, Empty, Heading, Icon, Panel, Press, ProgressBar, Txt } from './ui';

export type Form =
  | { type: 'task'; task?: Task }
  | { type: 'habit'; kind: HabitKind; habit?: Habit }
  | { type: 'product'; product?: Product };

type PanelProps<T> = { list: T[]; open: (form: Form) => void };
type Day = ReturnType<typeof summarize>;

export function Dashboard({ data, open }: { data: Data; open: (form: Form) => void }) {
  const { twoColumns, compact } = useLayout();
  const now = new Date();
  const day = summarize(data, now);

  const tasks = <TasksPanel list={day.tasks} open={open} />;
  const items = <ItemsPanel list={day.items} open={open} />;
  const routines = <RoutinesPanel list={day.routines} open={open} />;
  const products = <ProductsPanel list={day.products} open={open} />;

  // Bölümler yukarıdan aşağı sırayla yerine oturur; toplam süre kısa tutulur.
  const step = (i: number) => i * 45;
  return (
    <>
      <Reveal>
        <Heading size={compact ? 20 : 22}>
          {greeting(now.getHours())}, {data.user.name}
        </Heading>
        <Txt size={14} color={colors.muted}>
          {dayNote(day, now)}
        </Txt>
      </Reveal>
      <Reveal delay={step(1)}>
        <Summary day={day} now={now} />
      </Reveal>
      {isEmptyAccount(data) && (
        <Reveal delay={step(2)} style={styles.samples}>
          <Txt size={14} color={colors.muted} style={styles.samplesText}>
            Hesabın boş. Örnek kayıtlarla başlayıp sonra düzenleyebilirsin.
          </Txt>
          <SampleButton />
        </Reveal>
      )}
      {twoColumns ? (
        <>
          <View style={styles.pair}>
            <Reveal delay={step(2)} style={styles.half}>{tasks}</Reveal>
            <Reveal delay={step(3)} style={styles.half}>{items}</Reveal>
          </View>
          <View style={styles.pair}>
            <Reveal delay={step(4)} style={styles.half}>{routines}</Reveal>
            <Reveal delay={step(5)} style={styles.half}>{products}</Reveal>
          </View>
        </>
      ) : (
        <>
          {[tasks, items, routines, products].map((panel, i) => (
            <Reveal key={i} delay={step(i + 2)}>
              {panel}
            </Reveal>
          ))}
        </>
      )}
      {data.suggestions.length > 0 && (
        <Reveal delay={step(6)}>
          <Suggestions list={data.suggestions} habits={data.habits} />
        </Reveal>
      )}
    </>
  );
}

const doneCount = (habits: Habit[]) => habits.filter((h) => h.done_today).length;

/** Günün sayıları: tek şeritte dört bölüm, her biri ilgili sayfaya götürür. */
function Summary({ day, now }: { day: Day; now: Date }) {
  const router = useRouter();
  const { compact } = useLayout();
  const cells = [
    { path: '/tasks', label: 'Görev', done: day.doneTasks, total: day.tasks.length },
    { path: '/items', label: 'Eşya', done: doneCount(day.items), total: day.items.length },
    { path: '/routines', label: 'Rutin', done: doneCount(day.routines), total: day.routines.length },
    { path: '/products', label: compact ? 'Ürün' : 'Yaklaşan ürün', total: day.products.length },
  ] as const;
  // En fazla bir hücre vurgulanır: önce geciken görev, yoksa tarihi yaklaşan ürün.
  const attention = day.tasks.some((t) => isLate(t, now))
    ? '/tasks'
    : day.products.length
      ? '/products'
      : null;
  return (
    <View style={styles.summary}>
      {cells.map((cell, i) => {
        const value = 'done' in cell && cell.total ? `${cell.done}/${cell.total}` : `${cell.total}`;
        const marked = cell.path === attention;
        return (
          <Press
            key={cell.path}
            accessibilityRole="link"
            accessibilityLabel={`${cell.label}: ${value}`}
            onPress={() => router.navigate(cell.path)}
            style={[styles.cell, compact && styles.cellCompact, i > 0 && styles.cellDivider, marked && styles.cellMarked]}
            activeColor={marked ? colors.warningSoft : undefined}
          >
            <Reveal key={value} offset={5} ms={220}>
              <Txt weight="semibold" size={16} color={marked ? colors.warning : colors.ink}>
                {value}
              </Txt>
            </Reveal>
            <Txt size={13} color={marked ? colors.warning : colors.muted}>
              {cell.label}
            </Txt>
          </Press>
        );
      })}
    </View>
  );
}

function TasksPanel({ list, open }: PanelProps<Task>) {
  const add = () => open({ type: 'task' });
  const title = 'Bugünün görevleri';
  if (!list.length) {
    return (
      <Panel title={title} icon={sections.tasks.icon}>
        <Empty text="Bugün için görev yok." action="Görev ekle" onPress={add} />
      </Panel>
    );
  }
  return (
    <Panel title={title} icon={sections.tasks.icon} add={{ label: 'Görev ekle', onPress: add }}>
      {list.map((t) => (
        <TaskRow key={t.id} task={t} onEdit={() => open({ type: 'task', task: t })} />
      ))}
    </Panel>
  );
}

function ItemsPanel({ list, open }: PanelProps<Habit>) {
  const add = () => open({ type: 'habit', kind: 'item' });
  const title = 'Yanıma almalıyım';
  if (!list.length) {
    return (
      <Panel title={title} icon={sections.items.icon}>
        <Empty text="Bugün alınacak eşya yok." action="Eşya ekle" onPress={add} />
      </Panel>
    );
  }
  const left = list.length - doneCount(list);
  return (
    <Panel
      title={title}
      icon={sections.items.icon}
      note={left ? `${left} eşya eksik` : 'Hepsi yanında'}
      add={{ label: 'Eşya ekle', onPress: add }}
    >
      {list.map((h) => (
        <HabitRow key={h.id} habit={h} onEdit={() => open({ type: 'habit', kind: 'item', habit: h })} />
      ))}
    </Panel>
  );
}

function RoutinesPanel({ list, open }: PanelProps<Habit>) {
  const add = () => open({ type: 'habit', kind: 'routine' });
  const title = 'Günlük rutinlerim';
  if (!list.length) {
    return (
      <Panel title={title} icon={sections.routines.icon}>
        <Empty text="Bugün için rutin yok." action="Rutin ekle" onPress={add} />
      </Panel>
    );
  }
  const rate = doneCount(list) / list.length;
  return (
    <Panel
      title={title}
      icon={sections.routines.icon}
      note={
        <View style={styles.rate}>
          <ProgressBar value={rate} label="Bugünkü rutinler" />
          <Txt size={13} color={colors.muted}>
            %{Math.round(rate * 100)}
          </Txt>
        </View>
      }
      add={{ label: 'Rutin ekle', onPress: add }}
    >
      {list.map((h) => (
        <HabitRow
          key={h.id}
          habit={h}
          onEdit={() => open({ type: 'habit', kind: 'routine', habit: h })}
        />
      ))}
    </Panel>
  );
}

function ProductsPanel({ list, open }: PanelProps<Product>) {
  const add = () => open({ type: 'product' });
  const title = 'Tarihi yaklaşan ürünler';
  if (!list.length) {
    return (
      <Panel title={title} icon={sections.products.icon}>
        <Empty text="Tarihi yaklaşan ürün yok." action="Ürün ekle" onPress={add} />
      </Panel>
    );
  }
  return (
    <Panel title={title} icon={sections.products.icon} checks={false} add={{ label: 'Ürün ekle', onPress: add }}>
      {list.map((p) => (
        <ProductRow key={p.id} product={p} onEdit={() => open({ type: 'product', product: p })} />
      ))}
    </Panel>
  );
}

function Suggestions({ list, habits }: { list: Suggestion[]; habits: Habit[] }) {
  return (
    <Panel title="Öneriler">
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
      <View style={styles.suggestionIcon}>
        <Icon as={Lightbulb} size={16} />
      </View>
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
  samples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  samplesText: { flexShrink: 1 },
  summary: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.panel,
    overflow: 'hidden',
  },
  cell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  cellCompact: { flexDirection: 'column', alignItems: 'flex-start', gap: 0, paddingHorizontal: 14 },
  cellMarked: { backgroundColor: colors.warningSoft },
  cellDivider: { borderLeftWidth: 1, borderLeftColor: colors.line },
  half: { flex: 1 },
  pair: { flexDirection: 'row', gap: 14, alignItems: 'stretch' },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  suggestion: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  suggestionIcon: { alignSelf: 'flex-start', marginTop: 2 },
  suggestionText: { flexGrow: 1, flexShrink: 1, flexBasis: 200 },
});
