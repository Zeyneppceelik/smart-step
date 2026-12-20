import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import {
  addDays,
  clock,
  dueText,
  isoDate,
  maskDate,
  maskTime,
  parseDate,
  parseTime,
  showDate,
} from '../../domain/dates';
import type { Task } from '../../domain/types';
import { Chips, Empty, Field, FormModal, IconButton, Row, Screen, Section } from '../../presentation/ui';

const DATE_SHORTCUTS = [
  { value: 0, label: 'Bugün' },
  { value: 1, label: 'Yarın' },
  { value: 7, label: 'Haftaya' },
];

function TaskForm({ task, onClose }: { task?: Task; onClose: () => void }) {
  const { run } = useAssistant();
  const due = task?.due_at ? new Date(task.due_at) : null;
  const [title, setTitle] = useState(task?.title ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [date, setDate] = useState(due ? showDate(isoDate(due)) : '');
  const [time, setTime] = useState(due ? clock(due) : '');
  const [errors, setErrors] = useState<{ title?: string; date?: string; time?: string }>({});

  const save = async () => {
    const day = parseDate(date);
    const at = parseTime(time || '09:00');
    const found = {
      title: title.trim() ? undefined : 'Görevin adını yaz.',
      date: date && !day ? 'Tarihi GG.AA.YYYY biçiminde yaz.' : !date && time ? 'Saat için tarih de gerekli.' : undefined,
      time: at ? undefined : 'Saati SS:DD biçiminde yaz.',
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) return false;
    const dueAt = day ? new Date(`${day}T${at}:00`).toISOString() : null;
    return run(() => api.saveTask({ title: title.trim(), notes: notes.trim(), due_at: dueAt }, task?.id));
  };

  return (
    <FormModal
      title={task ? 'Görevi düzenle' : 'Yeni görev'}
      onClose={onClose}
      onSave={save}
      onDelete={task && (() => run(() => api.deleteTask(task.id)))}
    >
      <Field label="Görev" value={title} onChangeText={setTitle} error={errors.title} placeholder="Elektrik faturasını öde" maxLength={120} />
      <Chips
        options={DATE_SHORTCUTS}
        selected={DATE_SHORTCUTS.map((s) => s.value).filter((n) => showDate(isoDate(addDays(new Date(), n))) === date)}
        onPress={(n) => setDate(showDate(isoDate(addDays(new Date(), n))))}
      />
      <Field label="Tarih (isteğe bağlı)" value={date} onChangeText={(t) => setDate(maskDate(t))} error={errors.date} placeholder="GG.AA.YYYY" keyboardType="number-pad" />
      <Field label="Saat (boşsa 09:00)" value={time} onChangeText={(t) => setTime(maskTime(t))} error={errors.time} placeholder="SS:DD" keyboardType="number-pad" />
      <Field label="Not (isteğe bağlı)" value={notes} onChangeText={setNotes} multiline maxLength={1000} />
    </FormModal>
  );
}

export default function Tasks() {
  const { data, run } = useAssistant();
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const tasks = data?.tasks ?? [];
  const open = tasks.filter((t) => !t.completed_at);
  const done = tasks
    .filter((t) => t.completed_at)
    .sort((a, b) => Date.parse(b.completed_at!) - Date.parse(a.completed_at!))
    .slice(0, 20);

  const row = (task: Task) => {
    const due = task.due_at ? new Date(task.due_at) : null;
    const late = !task.completed_at && !!due && due < new Date();
    return (
      <Row
        key={task.id}
        title={task.title}
        detail={[due && (late ? `Gecikti: ${dueText(due)}` : dueText(due)), task.notes].filter(Boolean).join('\n')}
        tone={late ? 'danger' : undefined}
        done={!!task.completed_at}
        onToggle={() => run(() => api.setTaskDone(task.id, !task.completed_at))}
        onPress={() => setEditing(task)}
      />
    );
  };

  return (
    <Screen title="Görevler" action={<IconButton icon="add-circle" label="Görev ekle" onPress={() => setEditing('new')} />}>
      <Section title="Yapılacaklar">
        {open.length ? open.map(row) : <Empty text="Açık görevin yok. Sağ üstteki + ile ekleyebilirsin." />}
      </Section>
      {done.length > 0 && <Section title="Son tamamlananlar">{done.map(row)}</Section>}
      {editing && <TaskForm task={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </Screen>
  );
}
