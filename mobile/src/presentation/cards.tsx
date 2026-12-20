import { CalendarClock, Clock3, Flag, Flame, Siren, Trash2, Utensils } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { api } from '../data/api';
import { daysText, daysUntil, dueText, expiryText, showDate } from '../domain/dates';
import { SOON_DAYS, URGENT_DAYS, isLate } from '../domain/today';
import type { Habit, Product, Task } from '../domain/types';
import { itemIcon, productIcon, routineIcon } from './icons';
import { CheckMark, ProgressBar, Touch } from './motion';
import { priorities } from './priorities';
import { colors, tones } from './theme';
import { useToast } from './Toast';
import { Badge, Button, IconTile, Txt } from './ui';

function CheckBox(props: { title: string; done: boolean; color: string; onPress: () => void }) {
  return (
    <Touch
      accessibilityRole="checkbox"
      accessibilityLabel={props.title}
      accessibilityState={{ checked: props.done }}
      aria-checked={props.done}
      onPress={props.onPress}
    >
      <CheckMark done={props.done} color={props.color} />
    </Touch>
  );
}

const Title = ({ text, done }: { text: string; done?: boolean }) => (
  <Txt weight="medium" color={done ? colors.muted : colors.ink} style={done && styles.done}>
    {text}
  </Txt>
);

export function TaskCard({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const { run } = useAssistant();
  const toast = useToast();
  const done = !!task.completed_at;
  const late = isLate(task, new Date());
  const priority = priorities[task.priority];
  const toggle = async () => {
    const ok = await run(() => api.setTaskDone(task.id, !done));
    if (ok && !done) toast('Bir görev daha tamam!');
  };
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: done ? colors.background : priority.soft, borderLeftColor: priority.color },
        styles.striped,
        done && { borderLeftColor: colors.line },
      ]}
    >
      <CheckBox title={task.title} done={done} color={tones.blue.main} onPress={toggle} />
      <View style={styles.grow}>
        <Touch accessibilityRole="button" accessibilityHint="Düzenle" onPress={onEdit} style={styles.body}>
          <Title text={task.title} done={done} />
          {!!task.notes && (
            <Txt size={13} color={colors.muted} numberOfLines={2}>
              {task.notes}
            </Txt>
          )}
          {!done && (
            <View style={styles.badges}>
              {task.due_at && (
                <Badge
                  icon={late ? Siren : CalendarClock}
                  label={`${late ? 'Gecikti: ' : ''}${dueText(new Date(task.due_at))}`}
                  color={late ? '#FFFFFF' : colors.ink}
                  background={late ? colors.danger : '#FFFFFF'}
                />
              )}
              <Badge icon={Flag} label={priority.label} color={priority.color} background="#FFFFFF" />
            </View>
          )}
        </Touch>
      </View>
    </View>
  );
}

function useHabitToggle(habit: Habit, message: string) {
  const { run } = useAssistant();
  const toast = useToast();
  return async () => {
    const ok = await run(() => api.setHabitDone(habit.id, !habit.done_today));
    if (ok && !habit.done_today) toast(message);
  };
}

/** Ana sayfadaki dokununca işaretlenen eşya kutusu. */
export function ItemTile({ habit }: { habit: Habit }) {
  const toggle = useHabitToggle(habit, `${habit.title} yanında!`);
  const done = habit.done_today;
  const { main, soft } = tones.turquoise;
  return (
    <Touch
      lift
      accessibilityRole="checkbox"
      accessibilityLabel={habit.title}
      accessibilityState={{ checked: done }}
      aria-checked={done}
      onPress={toggle}
      style={[styles.tile, done && { backgroundColor: soft, borderColor: main }]}
    >
      <View style={styles.tileTop}>
        <IconTile
          icon={itemIcon(habit.title)}
          color={done ? '#FFFFFF' : main}
          background={done ? main : soft}
        />
        <CheckMark done={done} color={main} />
      </View>
      <Txt weight="medium" numberOfLines={2}>
        {habit.title}
      </Txt>
      <Txt size={13} weight="medium" color={done ? main : colors.muted}>
        {done ? 'Alındı' : `Alınmadı, çıkış ${habit.time.slice(0, 5)}`}
      </Txt>
    </Touch>
  );
}

export function HabitCard({ habit, onEdit }: { habit: Habit; onEdit: () => void }) {
  const item = habit.kind === 'item';
  const { main, soft } = tones[item ? 'turquoise' : 'mint'];
  const toggle = useHabitToggle(habit, item ? `${habit.title} yanında!` : 'Rutin tamam, aferin!');
  const success = habit.scheduled ? 1 - habit.missed / habit.scheduled : null;
  return (
    <View style={[styles.card, { borderColor: habit.done_today ? main : colors.line }]}>
      <View style={styles.cardTop}>
        <IconTile icon={(item ? itemIcon : routineIcon)(habit.title)} color={main} background={soft} />
        <View style={styles.grow}>
          <Touch accessibilityRole="button" accessibilityHint="Düzenle" onPress={onEdit} style={styles.body}>
            <Title text={habit.title} done={habit.done_today} />
            <View style={styles.badges}>
              <Badge icon={Clock3} label={habit.time.slice(0, 5)} color={main} background={soft} />
              {habit.streak > 1 && (
                <Badge
                  icon={Flame}
                  label={`${habit.streak} kez üst üste`}
                  color={colors.warning}
                  background={colors.warningSoft}
                />
              )}
            </View>
            <Txt size={13} color={colors.muted}>
              {daysText(habit.days)}
            </Txt>
          </Touch>
        </View>
        {habit.today && (
          <CheckBox title={habit.title} done={habit.done_today} color={main} onPress={toggle} />
        )}
      </View>
      {success !== null && (
        <View style={styles.progress}>
          <View style={styles.grow}>
            <ProgressBar value={success} color={main} track={soft} label={`${habit.title} son 4 hafta`} />
          </View>
          <Txt size={12} weight="medium" color={colors.muted}>
            Son 4 hafta %{Math.round(success * 100)}
          </Txt>
        </View>
      )}
    </View>
  );
}

export function expiryLevel(days: number) {
  if (days <= URGENT_DAYS) return { color: colors.danger, soft: colors.dangerSoft, icon: Siren };
  if (days <= SOON_DAYS) return { color: colors.warning, soft: colors.warningSoft, icon: CalendarClock };
  return { color: colors.success, soft: colors.successSoft, icon: CalendarClock };
}

export function ProductCard({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const { run } = useAssistant();
  const toast = useToast();
  const days = daysUntil(product.expires_on);
  const level = expiryLevel(days);
  const close = async (status: 'consumed' | 'wasted') => {
    const ok = await run(() => api.setProductStatus(product.id, status));
    if (ok && status === 'consumed') toast('Afiyet olsun, israf yok!');
  };
  return (
    <View style={[styles.card, { borderColor: days <= SOON_DAYS ? level.color : colors.line }]}>
      <Touch accessibilityRole="button" accessibilityHint="Düzenle" onPress={onEdit} style={styles.cardTop}>
        <IconTile icon={productIcon(product.name)} color={level.color} background={level.soft} />
        <View style={[styles.grow, styles.body]}>
          <Title text={product.name} />
          <Txt size={13} color={colors.muted}>
            {[product.quantity, showDate(product.expires_on)].filter(Boolean).join(', ')}
          </Txt>
          <Badge icon={level.icon} label={expiryText(days)} color={level.color} background={level.soft} />
        </View>
      </Touch>
      <View style={styles.actions}>
        <Button
          small
          kind="soft"
          tone="mint"
          icon={Utensils}
          label="Tükettim"
          accessibilityLabel={`${product.name} tüketildi`}
          onPress={() => close('consumed')}
        />
        <Button
          small
          kind="ghost"
          tone="danger"
          icon={Trash2}
          label="Çöpe attım"
          accessibilityLabel={`${product.name} çöpe gitti`}
          onPress={() => close('wasted')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 6 },
  striped: { borderLeftWidth: 5 },
  body: { gap: 4, paddingVertical: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tile: {
    minHeight: 136,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 4,
  },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  card: {
    borderRadius: 20,
    borderWidth: 1.5,
    backgroundColor: colors.surface,
    padding: 14,
    gap: 12,
  },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
