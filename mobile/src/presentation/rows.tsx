import { Flag, RotateCcw, Trash2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { api } from '../data/api';
import {
  clock,
  dayMonth,
  daysText,
  daysUntil,
  expiryText,
  fromIso,
  isoDate,
  shortDay,
} from '../domain/dates';
import { SOON_DAYS, URGENT_DAYS, isLate } from '../domain/today';
import type { Habit, Priority, Product, Task } from '../domain/types';
import { colors, useLayout } from './theme';
import { useToast } from './Toast';
import { Button, Icon, IconButton, ProgressBar, Row, Txt } from './ui';

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Düşük',
  normal: 'Normal',
  high: 'Yüksek',
};

export function TaskRow({ task, onEdit }: { task: Task; onEdit: () => void }) {
  const { run } = useAssistant();
  const toast = useToast();
  const now = new Date();
  const done = !!task.completed_at;
  const due = task.due_at ? new Date(task.due_at) : null;
  const isToday = !!due && daysUntil(isoDate(due), now) === 0;
  const high = task.priority === 'high' && !done;

  const setDone = (value: boolean) => run(() => api.setTaskDone(task.id, value));
  const toggle = async () => {
    if ((await setDone(!done)) && !done) toast('Görev tamamlandı', () => setDone(false));
  };
  return (
    <Row
      when={due ? (isToday ? clock(due) : shortDay(due, now)) : ''}
      whenDetail={due && !isToday ? clock(due) : undefined}
      whenColor={isLate(task, now) ? colors.danger : undefined}
      title={task.title}
      tag={task.label}
      detail={task.notes}
      done={done}
      onToggle={toggle}
      onEdit={onEdit}
      trailing={
        task.priority !== 'normal' &&
        !done && (
          <View style={styles.priority}>
            <Icon as={Flag} size={14} color={high ? colors.danger : colors.control} />
            <Txt size={13} color={high ? colors.danger : colors.muted}>
              {PRIORITY_LABELS[task.priority]}
            </Txt>
          </View>
        )
      }
    />
  );
}

/** `full`: gün bilgisi ve son 4 haftanın tamamlanma oranı da gösterilir. */
export function HabitRow(props: { habit: Habit; full?: boolean; onEdit: () => void }) {
  const { habit, full = false, onEdit } = props;
  const { run } = useAssistant();
  const { compact } = useLayout();
  const success = habit.scheduled ? 1 - habit.missed / habit.scheduled : null;
  const streak = habit.streak > 2 ? `${habit.streak} kez üst üste` : '';
  return (
    <Row
      when={habit.time.slice(0, 5)}
      title={habit.title}
      detail={[full && daysText(habit.days), streak].filter(Boolean).join(', ')}
      done={habit.done_today}
      onToggle={
        habit.today ? () => run(() => api.setHabitDone(habit.id, !habit.done_today)) : undefined
      }
      onEdit={onEdit}
      trailing={
        !full ? (
          habit.kind === 'routine' && (
            <Txt size={13} color={habit.done_today ? colors.primary : colors.muted}>
              {habit.done_today ? 'Tamamlandı' : 'Bekliyor'}
            </Txt>
          )
        ) : success !== null && (
          <View style={styles.rate}>
            <ProgressBar value={success} label={`${habit.title}, son 4 hafta`} />
            <Txt size={13} color={colors.muted}>
              {compact ? '' : 'Son 4 hafta '}%{Math.round(success * 100)}
            </Txt>
          </View>
        )
      }
    />
  );
}

function expiryColor(days: number): string {
  if (days <= URGENT_DAYS) return colors.danger;
  return days <= SOON_DAYS ? colors.warning : colors.muted;
}

export function ProductRow({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const { run } = useAssistant();
  const toast = useToast();
  const days = daysUntil(product.expires_on);
  const setStatus = (status: Product['status']) =>
    run(() => api.setProductStatus(product.id, status));
  const close = async (status: 'consumed' | 'wasted', message: string) => {
    if (await setStatus(status)) toast(message, () => setStatus('active'));
  };
  return (
    <Row
      when={dayMonth(fromIso(product.expires_on))}
      title={product.quantity ? `${product.name}, ${product.quantity}` : product.name}
      detail={expiryText(days)}
      detailColor={expiryColor(days)}
      onEdit={onEdit}
      trailing={
        <View style={styles.actions}>
          <Button
            small
            kind="outline"
            label="Tüketildi"
            accessibilityLabel={`${product.name} tüketildi`}
            onPress={() => close('consumed', `${product.name} tüketildi`)}
          />
          <IconButton
            icon={Trash2}
            label={`${product.name} çöpe gitti`}
            onPress={() => close('wasted', `${product.name} çöpe gitti olarak işaretlendi`)}
          />
        </View>
      }
    />
  );
}

export function ClosedProductRow({ product }: { product: Product }) {
  const { run } = useAssistant();
  return (
    <Row
      when=""
      title={product.name}
      detail={product.status === 'consumed' ? 'Tüketildi' : 'Çöpe gitti'}
      trailing={
        <Button
          small
          kind="quiet"
          icon={RotateCcw}
          label="Geri al"
          accessibilityLabel={`${product.name} geri al`}
          onPress={() => run(() => api.setProductStatus(product.id, 'active'))}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  priority: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
