import { useState } from 'react';
import { Text } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { api } from '../data/api';
import { SHORT_DAYS, daysText, maskTime, parseTime } from '../domain/dates';
import type { Habit, HabitKind } from '../domain/types';
import { colors } from './theme';
import { Chips, Empty, Field, FormModal, IconButton, Row, Screen, Section } from './ui';

const TEXT = {
  item: {
    screen: 'Eşyalar',
    subtitle: 'Evden çıkmadan 15 dakika önce hatırlatırım.',
    create: 'Yeni eşya',
    edit: 'Eşyayı düzenle',
    title: 'Eşya',
    titleHint: 'Anahtar',
    time: 'Evden çıkış saati',
    defaultTime: '08:00',
    empty: 'Yanına alman gereken ilk eşyayı sağ üstteki + ile ekle.',
  },
  routine: {
    screen: 'Rutinler',
    subtitle: 'Alışkanlıklarını takip eder, saatini sana göre öneririm.',
    create: 'Yeni rutin',
    edit: 'Rutini düzenle',
    title: 'Rutin',
    titleHint: 'İlaç iç',
    time: 'Saat',
    defaultTime: '21:00',
    empty: 'İlk rutinini sağ üstteki + ile ekle.',
  },
};

const DAY_OPTIONS = SHORT_DAYS.map((label, value) => ({ value, label }));

function HabitForm({ kind, habit, onClose }: { kind: HabitKind; habit?: Habit; onClose: () => void }) {
  const { run } = useAssistant();
  const text = TEXT[kind];
  const [title, setTitle] = useState(habit?.title ?? '');
  const [time, setTime] = useState(habit?.time.slice(0, 5) ?? text.defaultTime);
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
    if (!at || Object.values(found).some(Boolean)) return false;
    return run(() => api.saveHabit({ kind, title: title.trim(), time: at, days }, habit?.id));
  };

  return (
    <FormModal
      title={habit ? text.edit : text.create}
      onClose={onClose}
      onSave={save}
      onDelete={habit && (() => run(() => api.deleteHabit(habit.id)))}
    >
      <Field label={text.title} value={title} onChangeText={setTitle} error={errors.title} placeholder={text.titleHint} maxLength={120} />
      <Field label={text.time} value={time} onChangeText={(t) => setTime(maskTime(t))} error={errors.time} placeholder="SS:DD" keyboardType="number-pad" />
      <Chips
        options={DAY_OPTIONS}
        selected={days}
        onPress={(d) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort())}
      />
      {!!errors.days && <Text style={{ color: colors.danger }}>{errors.days}</Text>}
    </FormModal>
  );
}

export function habitDetail(habit: Habit): string {
  const streak = habit.streak > 1 ? `${habit.streak} kez üst üste` : '';
  return [habit.time.slice(0, 5), daysText(habit.days), streak].filter(Boolean).join(', ');
}

export function HabitsScreen({ kind }: { kind: HabitKind }) {
  const { data } = useAssistant();
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const text = TEXT[kind];
  const habits = (data?.habits ?? []).filter((h) => h.kind === kind);

  return (
    <Screen
      title={text.screen}
      subtitle={text.subtitle}
      action={<IconButton icon="add-circle" label={text.create} onPress={() => setEditing('new')} />}
    >
      <Section title="Kayıtlı">
        {habits.length ? (
          habits.map((h) => (
            <Row
              key={h.id}
              title={h.title}
              detail={
                habitDetail(h) +
                (h.missed ? `\nSon 4 haftada ${h.scheduled} günün ${h.missed} tanesi atlandı` : '')
              }
              onPress={() => setEditing(h)}
            />
          ))
        ) : (
          <Empty text={text.empty} />
        )}
      </Section>
      {editing && (
        <HabitForm
          kind={kind}
          habit={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </Screen>
  );
}
