import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import { addDays, clock, isoDate, maskDate, maskTime, parseDate, parseTime, showDate } from '../../domain/dates';
import type { Priority, Task } from '../../domain/types';
import { PRIORITY_LABELS } from '../rows';
import { FormSheet } from '../Sheet';
import { Choices, Field } from '../ui';

const DATE_SHORTCUTS = [
  { value: 0, label: 'Bugün' },
  { value: 1, label: 'Yarın' },
  { value: 7, label: 'Haftaya' },
];
const PRIORITY_OPTIONS = (['low', 'normal', 'high'] as Priority[]).map((value) => ({
  value,
  label: PRIORITY_LABELS[value],
}));

const inDays = (n: number) => showDate(isoDate(addDays(new Date(), n)));

/** Bugün için önerilen saat: bir sonraki tam saat. */
function nextHour(): string {
  const hour = new Date().getHours() + 1;
  return hour > 23 ? '23:59' : `${String(hour).padStart(2, '0')}:00`;
}

type Props = { task?: Task; forToday?: boolean; onClose: () => void };

export function TaskForm({ task, forToday = false, onClose }: Props) {
  const { data, run } = useAssistant();
  const due = task?.due_at ? new Date(task.due_at) : null;
  const [title, setTitle] = useState(task?.title ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [label, setLabel] = useState(task?.label ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'normal');
  const [date, setDate] = useState(due ? showDate(isoDate(due)) : forToday ? inDays(0) : '');
  const [time, setTime] = useState(due ? clock(due) : forToday ? nextHour() : '');
  const [errors, setErrors] = useState<{ title?: string; date?: string; time?: string }>({});

  const pickDay = (n: number) => {
    setDate(inDays(n));
    if (!time) setTime(n === 0 ? nextHour() : '09:00');
  };

  const labels = [...new Set((data?.tasks ?? []).map((t) => t.label).filter(Boolean))].slice(0, 5);

  const save = async () => {
    const day = parseDate(date);
    const at = parseTime(time || '09:00');
    const dateError = date && !day ? 'Tarihi GG.AA.YYYY biçiminde yaz.' : undefined;
    const found = {
      title: title.trim() ? undefined : 'Görevin adını yaz.',
      date: !date && time ? 'Saat için tarih de gerekli.' : dateError,
      time: at ? undefined : 'Saati SS:DD biçiminde yaz.',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return false;
    const dueAt = day ? new Date(`${day}T${at}:00`).toISOString() : null;
    return run(() =>
      api.saveTask({ title: title.trim(), notes: notes.trim(), due_at: dueAt, priority, label: label.trim() }, task?.id),
    );
  };

  return (
    <FormSheet
      title={task ? 'Görevi düzenle' : 'Yeni görev'}
      onClose={onClose}
      onSave={save}
      onDelete={task && (() => run(() => api.deleteTask(task.id)))}
    >
      <Field
        label="Görev"
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        placeholder="Elektrik faturasını öde"
        maxLength={120}
      />
      <Field
        label="Etiket (isteğe bağlı)"
        value={label}
        onChangeText={setLabel}
        placeholder="Market"
        maxLength={24}
      />
      {labels.length > 0 && (
        <Choices
          label="Kullandığın etiketler"
          options={labels.map((value) => ({ value, label: value }))}
          selected={[label]}
          onPress={setLabel}
        />
      )}
      <Choices
        label="Öncelik"
        options={PRIORITY_OPTIONS}
        selected={[priority]}
        onPress={setPriority}
      />
      <Choices
        label="Ne zaman?"
        options={DATE_SHORTCUTS}
        selected={DATE_SHORTCUTS.map((s) => s.value).filter((n) => inDays(n) === date)}
        onPress={pickDay}
      />
      <View style={styles.pair}>
        <View style={styles.half}>
          <Field
            label="Tarih (isteğe bağlı)"
            value={date}
            onChangeText={(t) => setDate(maskDate(t))}
            error={errors.date}
            placeholder="GG.AA.YYYY"
            keyboardType="number-pad"
          />
        </View>
        <View style={styles.half}>
          <Field
            label="Saat (boşsa 09:00)"
            value={time}
            onChangeText={(t) => setTime(maskTime(t))}
            error={errors.time}
            placeholder="SS:DD"
            keyboardType="number-pad"
          />
        </View>
      </View>
      <Field
        label="Not (isteğe bağlı)"
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={1000}
      />
    </FormSheet>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
});
