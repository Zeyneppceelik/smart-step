import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import { SHORT_DAYS, maskTime, parseTime } from '../../domain/dates';
import type { Habit, HabitKind } from '../../domain/types';
import { FormSheet } from '../Sheet';
import { colors } from '../theme';
import { Chips, Field, Txt } from '../ui';

const TEXT = {
  item: {
    tone: 'turquoise',
    create: 'Yeni eşya',
    edit: 'Eşyayı düzenle',
    title: 'Eşya',
    placeholder: 'Anahtar',
    time: 'Evden çıkış saati',
    defaultTime: '08:00',
  },
  routine: {
    tone: 'mint',
    create: 'Yeni rutin',
    edit: 'Rutini düzenle',
    title: 'Rutin',
    placeholder: 'İlaç iç',
    time: 'Saat',
    defaultTime: '21:00',
  },
} as const;

const DAY_OPTIONS = SHORT_DAYS.map((label, value) => ({ value, label }));

type Props = { kind: HabitKind; habit?: Habit; onClose: () => void };

export function HabitForm({ kind, habit, onClose }: Props) {
  const { run } = useAssistant();
  const text = TEXT[kind];
  const [title, setTitle] = useState(habit?.title ?? '');
  const [time, setTime] = useState<string>(habit?.time.slice(0, 5) ?? text.defaultTime);
  const [days, setDays] = useState(habit?.days ?? DAY_OPTIONS.map((d) => d.value));
  const [errors, setErrors] = useState<{ title?: string; time?: string; days?: string }>({});

  const save = async () => {
    const at = parseTime(time);
    const found = {
      title: title.trim() ? undefined : 'Bir ad yaz.',
      time: at ? undefined : 'Saati SS:DD biçiminde yaz.',
      days: days.length ? undefined : 'En az bir gün seç.',
    };
    setErrors(found);
    if (!at || found.title || found.days) return false;
    return run(() => api.saveHabit({ kind, title: title.trim(), time: at, days }, habit?.id));
  };

  return (
    <FormSheet
      title={habit ? text.edit : text.create}
      tone={text.tone}
      onClose={onClose}
      onSave={save}
      onDelete={habit && (() => run(() => api.deleteHabit(habit.id)))}
    >
      <Field
        label={text.title}
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        placeholder={text.placeholder}
        maxLength={120}
      />
      <Field
        label={text.time}
        value={time}
        onChangeText={(t) => setTime(maskTime(t))}
        error={errors.time}
        placeholder="SS:DD"
        keyboardType="number-pad"
      />
      <Chips
        tone={text.tone}
        options={DAY_OPTIONS}
        selected={days}
        onPress={(d) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort())}
      />
      {!!errors.days && (
        <Txt size={13} color={colors.danger}>
          {errors.days}
        </Txt>
      )}
    </FormSheet>
  );
}
