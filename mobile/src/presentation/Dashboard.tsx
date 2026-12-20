import { useRouter } from 'expo-router';
import { Bell, CircleUser, Lightbulb } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant, type Data } from '../application/AssistantProvider';
import { api } from '../data/api';
import { longDate } from '../domain/dates';
import { dayNote, greeting, summarize } from '../domain/today';
import type { Habit, HabitKind, Product, Suggestion, Task } from '../domain/types';
import { sections } from './icons';
import { ProfileSheet, RemindersSheet } from './overlays';
import { HabitRow, ProductRow, TaskRow } from './rows';
import { colors, radius, useLayout } from './theme';
import { Button, Empty, Heading, IconButton, Panel, Press, ProgressBar, Txt } from './ui';

export type Form =
  | { type: 'task'; task?: Task }
  | { type: 'habit'; kind: HabitKind; habit?: Habit }
  | { type: 'product'; product?: Product };

const DAY_MS = 86_400_000;

type PanelProps<T> = { list: T[]; open: (form: Form) => void };
type Day = ReturnType<typeof summarize>;

export function Dashboard({ data, open }: { data: Data; open: (form: Form) => void }) {
  const { twoColumns } = useLayout();
  const now = new Date();
  const day = summarize(data, now);

  const tasks = <TasksPanel list={day.tasks} open={open} />;
  const items = <ItemsPanel list={day.items} open={open} />;
  const routines = <RoutinesPanel list={day.routines} open={open} />;
  const products = <ProductsPanel list={day.products} open={open} />;

  return (
    <>
      <Header data={data} note={dayNote(day, now)} now={now} />
      <Summary day={day} />
      {twoColumns ? (
        <View style={styles.columns}>
          <View style={styles.main}>
            {tasks}
            {routines}
          </View>
          <View style={styles.side}>
            {items}
            {products}
          </View>
        </View>
      ) : (
        <>
          {tasks}
          {items}
          {routines}
          {products}
        </>
      )}
      {data.suggestions.length > 0 && <Suggestions list={data.suggestions} habits={data.habits} />}
    </>
  );
}

function Header({ data, note, now }: { data: Data; note: string; now: Date }) {
  const { sidebar, compact } = useLayout();
  const [sheet, setSheet] = useState<'reminders' | 'profile' | null>(null);
  const upcoming = data.reminders.filter((r) => Date.parse(r.remind_at) > now.getTime());
  const soon = upcoming.filter((r) => Date.parse(r.remind_at) - now.getTime() < DAY_MS).length;
  const close = () => setSheet(null);
  return (
    <View style={styles.header}>
      <View style={styles.dateRow}>
        <Txt size={13} color={colors.muted} style={styles.grow}>
          {longDate(now)}
        </Txt>
        <Button
          small
          kind="quiet"
          icon={Bell}
          label={soon ? `24 saatte ${soon} hatırlatma` : 'Hatırlatmalar'}
          onPress={() => setSheet('reminders')}
        />
        {!sidebar && <IconButton icon={CircleUser} label="Profil" onPress={() => setSheet('profile')} />}
      </View>
      <Heading size={compact ? 23 : 26}>
        {greeting(now.getHours())}, {data.user.name}
      </Heading>
      <Txt color={colors.muted}>{note}</Txt>
      {sheet === 'reminders' && <RemindersSheet list={upcoming} onClose={close} />}
      {sheet === 'profile' && <ProfileSheet user={data.user} onClose={close} />}
    </View>
  );
}

const doneCount = (habits: Habit[]) => habits.filter((h) => h.done_today).length;

/** Günün sayıları: tek şeritte dört bölüm, her biri ilgili sayfaya götürür. */
function Summary({ day }: { day: Day }) {
  const router = useRouter();
  const { compact } = useLayout();
  const cells = [
    { path: '/tasks', label: 'Görev', done: day.doneTasks, total: day.tasks.length },
    { path: '/items', label: 'Eşya', done: doneCount(day.items), total: day.items.length },
    { path: '/routines', label: 'Rutin', done: doneCount(day.routines), total: day.routines.length },
    { path: '/products', label: compact ? 'Ürün' : 'Tarihi yaklaşan ürün', total: day.products.length },
  ] as const;
  return (
    <View style={styles.summary}>
      {cells.map((cell, i) => {
        const value = 'done' in cell && cell.total ? `${cell.done}/${cell.total}` : `${cell.total}`;
        return (
          <Press
            key={cell.path}
            accessibilityRole="link"
            accessibilityLabel={`${cell.label}: ${value}`}
            onPress={() => router.navigate(cell.path)}
            style={[styles.cell, compact && styles.cellCompact, i > 0 && styles.cellDivider]}
          >
            <Txt weight="semibold" size={17}>
              {value}
            </Txt>
            <Txt size={13} color={colors.muted}>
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
      <Panel title={title}>
        <Empty
          icon={sections.tasks.icon}
          title="Bugün için planlanmış bir görevin yok."
          text="Yeni bir görev ekleyerek gününü planlayabilirsin."
          action="Görev ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  return (
    <Panel title={title} add={{ label: 'Görev ekle', onPress: add }}>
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
      <Panel title={title}>
        <Empty
          icon={sections.items.icon}
          title="Bugün yanına alacağın bir eşya yok."
          text="Çıkmadan 15 dakika önce hatırlatılır."
          action="Eşya ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  const left = list.length - doneCount(list);
  return (
    <Panel
      title={title}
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
      <Panel title={title}>
        <Empty
          icon={sections.routines.icon}
          title="Bugüne ait bir rutinin yok."
          text="İlaç, spor, kitap gibi tekrar eden işlerini buradan izle."
          action="Rutin ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  const rate = doneCount(list) / list.length;
  return (
    <Panel
      title={title}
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
      <Panel title={title}>
        <Empty
          icon={sections.products.icon}
          title="Tarihi yaklaşan ürün yok."
          text="Son 3 güne giren ürünler burada görünür."
          action="Ürün ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  return (
    <Panel title={title} checks={false} add={{ label: 'Ürün ekle', onPress: add }}>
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
      <Lightbulb size={16} color={colors.control} style={styles.suggestionIcon} />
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
  grow: { flex: 1 },
  header: { gap: 2 },
  dateRow: { flexDirection: 'row', alignItems: 'center', minHeight: 36 },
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
    paddingVertical: 11,
  },
  cellCompact: { flexDirection: 'column', alignItems: 'flex-start', gap: 0, paddingHorizontal: 14 },
  cellDivider: { borderLeftWidth: 1, borderLeftColor: colors.line },
  columns: { flexDirection: 'row', gap: 16, alignItems: 'flex-start' },
  main: { flex: 11, gap: 16 },
  side: { flex: 9, gap: 16 },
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
