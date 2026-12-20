import { useRouter } from 'expo-router';
import { CircleCheckBig, ListChecks, Sparkles, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant, type Data } from '../application/AssistantProvider';
import { api } from '../data/api';
import { summarize } from '../domain/today';
import type { Habit, HabitKind, Product, Suggestion, Task } from '../domain/types';
import { HabitCard, ItemTile, ProductCard, TaskCard } from './cards';
import { Hero } from './Hero';
import { sections } from './icons';
import { ProgressBar, Touch } from './motion';
import { colors, shadow, tones, useLayout, type Tone } from './theme';
import { Button, Empty, Grid, IconTile, Panel, Txt } from './ui';

export type Form =
  | { type: 'task'; task?: Task }
  | { type: 'habit'; kind: HabitKind; habit?: Habit }
  | { type: 'product'; product?: Product };

type PanelProps<T> = { list: T[]; open: (form: Form) => void };

export function Dashboard({ data, open }: { data: Data; open: (form: Form) => void }) {
  const { twoColumns, compact } = useLayout();
  const router = useRouter();
  const day = summarize(data, new Date());

  const tasks = <TasksPanel list={day.tasks} open={open} />;
  const items = <ItemsPanel list={day.items} open={open} />;
  const routines = <RoutinesPanel list={day.routines} open={open} />;
  const products = <ProductsPanel list={day.products} open={open} />;

  return (
    <>
      <Hero user={data.user} reminders={data.reminders} done={day.done} total={day.total} />
      <Grid min={140} max={compact ? 2 : 4} gap={compact ? 12 : 16}>
        <Stat
          icon={ListChecks}
          tone="blue"
          value={day.tasks.length}
          label="Bugünkü görev"
          onPress={() => router.navigate('/tasks')}
        />
        <Stat
          icon={CircleCheckBig}
          tone="violet"
          value={day.doneTasks}
          label="Tamamlanan görev"
          onPress={() => router.navigate('/tasks')}
        />
        <Stat
          icon={sections.items.icon}
          tone="turquoise"
          value={day.items.filter((h) => !h.done_today).length}
          label="Alınacak eşya"
          onPress={() => router.navigate('/items')}
        />
        <Stat
          icon={sections.products.icon}
          tone="orange"
          value={day.products.length}
          label="Tarihi yaklaşan"
          onPress={() => router.navigate('/products')}
        />
      </Grid>
      <Suggestions list={data.suggestions.filter((s) => s.new_time)} habits={data.habits} />
      {twoColumns ? (
        <View style={styles.columns}>
          <View style={styles.column}>
            {tasks}
            {routines}
          </View>
          <View style={styles.column}>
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
      {/* Yalnızca bilgi veren öneriler günün işlerinin önüne geçmesin. */}
      <Suggestions list={data.suggestions.filter((s) => !s.new_time)} habits={data.habits} />
    </>
  );
}

function TasksPanel({ list, open }: PanelProps<Task>) {
  const add = () => open({ type: 'task' });
  const done = list.filter((t) => t.completed_at).length;
  if (!list.length) {
    return (
      <Panel section="tasks" title="Bugünün Görevleri">
        <Empty
          section="tasks"
          title="Bugün görev yok"
          text="Unutmak istemediğin bir işi yaz, zamanı gelince hatırlatayım."
          action="Görev ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  return (
    <Panel
      section="tasks"
      title="Bugünün Görevleri"
      hint={`${list.length - done} bekliyor, ${done} tamam`}
      addLabel="Görev ekle"
      onAdd={add}
    >
      <View style={styles.list}>
        {list.map((t) => (
          <TaskCard key={t.id} task={t} onEdit={() => open({ type: 'task', task: t })} />
        ))}
      </View>
    </Panel>
  );
}

function ItemsPanel({ list, open }: PanelProps<Habit>) {
  const add = () => open({ type: 'habit', kind: 'item' });
  const left = list.filter((h) => !h.done_today).length;
  if (!list.length) {
    return (
      <Panel section="items" title="Yanıma Almalıyım">
        <Empty
          section="items"
          title="Çantan boş görünüyor"
          text="Anahtar, cüzdan, şarj aleti: evden çıkmadan önce hatırlatırım."
          action="Eşya ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  return (
    <Panel
      section="items"
      title="Yanıma Almalıyım"
      hint={left ? `${left} eşya kaldı` : 'Her şey yanında'}
      addLabel="Eşya ekle"
      onAdd={add}
    >
      <Grid min={140}>
        {list.map((h) => (
          <ItemTile key={h.id} habit={h} />
        ))}
      </Grid>
    </Panel>
  );
}

function RoutinesPanel({ list, open }: PanelProps<Habit>) {
  const add = () => open({ type: 'habit', kind: 'routine' });
  if (!list.length) {
    return (
      <Panel section="routines" title="Günlük Rutinlerim">
        <Empty
          section="routines"
          title="Bugün rutin yok"
          text="Su içmek, ilaç almak, kitap okumak: küçük alışkanlıklarla başla."
          action="Rutin ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  const done = list.filter((h) => h.done_today).length;
  const progress = done / list.length;
  return (
    <Panel
      section="routines"
      title="Günlük Rutinlerim"
      hint={`${done}/${list.length} tamam, %${Math.round(progress * 100)}`}
      addLabel="Rutin ekle"
      onAdd={add}
    >
      <ProgressBar
        value={progress}
        color={tones.mint.main}
        track={tones.mint.soft}
        label="Bugünkü rutinler"
      />
      <View style={styles.list}>
        {list.map((h) => (
          <HabitCard
            key={h.id}
            habit={h}
            onEdit={() => open({ type: 'habit', kind: 'routine', habit: h })}
          />
        ))}
      </View>
    </Panel>
  );
}

function ProductsPanel({ list, open }: PanelProps<Product>) {
  const add = () => open({ type: 'product' });
  if (!list.length) {
    return (
      <Panel section="products" title="Tarihi Yaklaşan Ürünler">
        <Empty
          section="products"
          title="Tarihi yaklaşan ürün yok"
          text="Aldığın ürünleri ekle, son kullanma tarihinden önce haber vereyim."
          action="Ürün ekle"
          onPress={add}
        />
      </Panel>
    );
  }
  return (
    <Panel
      section="products"
      title="Tarihi Yaklaşan Ürünler"
      hint="Önce bunları tüket"
      addLabel="Ürün ekle"
      onAdd={add}
    >
      <View style={styles.list}>
        {list.map((p) => (
          <ProductCard key={p.id} product={p} onEdit={() => open({ type: 'product', product: p })} />
        ))}
      </View>
    </Panel>
  );
}

function Stat(props: {
  icon: LucideIcon;
  tone: Tone;
  value: number;
  label: string;
  onPress: () => void;
}) {
  const { main, soft } = tones[props.tone];
  return (
    <Touch
      lift
      accessibilityRole="button"
      accessibilityLabel={`${props.label}: ${props.value}`}
      onPress={props.onPress}
      style={[styles.stat, { backgroundColor: soft }]}
    >
      <View style={styles.statTop}>
        <IconTile icon={props.icon} color="#FFFFFF" background={main} />
        <Txt size={34} weight="bold" color={main}>
          {props.value}
        </Txt>
      </View>
      <Txt size={14} weight="medium">
        {props.label}
      </Txt>
    </Touch>
  );
}

function Suggestions({ list, habits }: { list: Suggestion[]; habits: Habit[] }) {
  return list.map((s) => (
    <SuggestionCard key={`${s.type}-${s.habit_id}`} suggestion={s} habits={habits} />
  ));
}

function SuggestionCard({ suggestion, habits }: { suggestion: Suggestion; habits: Habit[] }) {
  const { run } = useAssistant();
  const [busy, setBusy] = useState(false);
  const habit = habits.find((h) => h.id === suggestion.habit_id);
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
      <IconTile icon={Sparkles} color="#FFFFFF" background={tones.violet.main} />
      <View style={styles.suggestionText}>
        <Txt size={13} weight="semibold" color={tones.violet.main}>
          Akıllı öneri
        </Txt>
        <Txt size={14}>{suggestion.message}</Txt>
      </View>
      {habit && time && (
        <Button small label={`Saati ${time.slice(0, 5)} yap`} busy={busy} onPress={accept} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  column: { flex: 1, gap: 20 },
  list: { gap: 10 },
  stat: { borderRadius: 24, padding: 16, gap: 8, boxShadow: shadow.card },
  statTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  suggestion: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: '#CFC3FF',
  },
  suggestionText: { flexGrow: 1, flexShrink: 1, flexBasis: 200 },
});
