import { Apple, Flag, PackageCheck, RotateCcw, Trash2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { api } from '../data/api';
import {
  clock,
  daysText,
  daysUntil,
  expiryText,
  fromIso,
  fullDayMonth,
  isoDate,
  shortDay,
} from '../domain/dates';
import { SOON_DAYS, URGENT_DAYS, isLate } from '../domain/today';
import type { Habit, Priority, Product, Task } from '../domain/types';
import { colors, tones, useLayout } from './theme';
import { useToast } from './Toast';
import { Badge, Button, Icon, IconButton, ProgressBar, Row, Tile, Txt } from './ui';

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Düşük',
  normal: 'Normal',
  high: 'Yüksek',
};

const neutral = { bg: colors.hover, fg: colors.muted };
const urgent = { bg: colors.dangerSoft, fg: colors.danger };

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
      when={due ? (isToday ? clock(due) : `${shortDay(due, now)} ${clock(due)}`) : undefined}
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
          <View style={[styles.priority, { backgroundColor: high ? urgent.bg : neutral.bg }]}>
            <Icon as={Flag} size={13} color={high ? colors.danger : colors.muted} />
            <Txt size={12} weight="semibold" color={high ? colors.danger : colors.muted}>
              {PRIORITY_LABELS[task.priority]}
            </Txt>
          </View>
        )
      }
    />
  );
}

/**
 * `full`: gün bilgisi ve son 4 haftanın tamamlanma oranı da gösterilir.
 * Bugün ekranında rutinler seriyi, eşyalar çıkış saatini gösterir.
 */
export function HabitRow(props: { habit: Habit; full?: boolean; half?: boolean; onEdit: () => void }) {
  const { habit, full = false, onEdit } = props;
  const { run } = useAssistant();
  const { compact } = useLayout();
  const success = habit.scheduled ? 1 - habit.missed / habit.scheduled : null;
  const time = habit.time.slice(0, 5);
  const toggle = habit.today ? () => run(() => api.setHabitDone(habit.id, !habit.done_today)) : undefined;

  if (full) {
    const streak = habit.streak > 2 ? `${habit.streak} kez üst üste` : '';
    return (
      <Row
        when={time}
        title={habit.title}
        detail={[daysText(habit.days), streak].filter(Boolean).join(' · ')}
        done={habit.done_today}
        onToggle={toggle}
        onEdit={onEdit}
        trailing={
          success !== null && (
            <View style={styles.rate}>
              <ProgressBar value={success} label={`${habit.title}, son 4 hafta`} />
              <Txt size={12} weight="mono" color={colors.muted}>
                {compact ? '' : 'Son 4 hafta '}%{Math.round(success * 100)}
              </Txt>
            </View>
          )
        }
      />
    );
  }
  const streak = habit.kind === 'routine' && habit.streak > 1;
  return (
    <Row
      half={props.half}
      when={habit.kind === 'item' ? time : undefined}
      title={habit.title}
      done={habit.done_today}
      onToggle={toggle}
      onEdit={onEdit}
      trailing={
        habit.kind === 'routine' && (
          <Badge mono text={streak ? `${habit.streak} gün` : time} color={streak ? tones.mint : neutral} />
        )
      }
    />
  );
}

function expiryLook(days: number) {
  if (days <= URGENT_DAYS) return urgent;
  return days <= SOON_DAYS ? tones.peach : neutral;
}

/** `actions`: ürünler sayfasında tüketildi ve çöpe gitti butonları da çıkar. */
export function ProductRow(props: { product: Product; actions?: boolean; onEdit: () => void }) {
  const { product, actions = false, onEdit } = props;
  const { run } = useAssistant();
  const { compact } = useLayout();
  const toast = useToast();
  const days = daysUntil(product.expires_on);
  const setStatus = (status: Product['status']) =>
    run(() => api.setProductStatus(product.id, status));
  const close = async (status: 'consumed' | 'wasted', message: string) => {
    if (await setStatus(status)) toast(message, () => setStatus('active'));
  };
  const date = fullDayMonth(fromIso(product.expires_on));
  return (
    <Row
      leading={<Tile icon={Apple} tone="peach" size={36} fx="bob" />}
      title={product.name}
      detail={product.quantity ? `${product.quantity} · ${date}` : date}
      onEdit={onEdit}
      trailing={
        <View style={styles.actions}>
          <Badge text={expiryText(days)} color={expiryLook(days)} />
          {actions && (
            <>
              {compact ? (
                <IconButton
                  icon={PackageCheck}
                  label={`${product.name} tüketildi`}
                  onPress={() => close('consumed', `${product.name} tüketildi`)}
                />
              ) : (
                <Button
                  small
                  kind="outline"
                  label="Tüketildi"
                  accessibilityLabel={`${product.name} tüketildi`}
                  onPress={() => close('consumed', `${product.name} tüketildi`)}
                />
              )}
              <IconButton
                icon={Trash2}
                label={`${product.name} çöpe gitti`}
                onPress={() => close('wasted', `${product.name} çöpe gitti olarak işaretlendi`)}
              />
            </>
          )}
        </View>
      }
    />
  );
}

export function ClosedProductRow({ product }: { product: Product }) {
  const { run } = useAssistant();
  return (
    <Row
      leading={<Tile icon={Apple} tone="peach" size={36} />}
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
  priority: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  rate: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 },
});
