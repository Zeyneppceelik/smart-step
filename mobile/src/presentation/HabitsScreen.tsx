import { useState } from 'react';

import { useAssistant } from '../application/AssistantProvider';
import type { Habit, HabitKind } from '../domain/types';
import { HabitCard } from './cards';
import { HabitForm } from './forms/HabitForm';
import { Empty, Grid, PageHeader, Panel, Screen } from './ui';

const TEXT = {
  item: {
    section: 'items',
    intro: 'Evden çıkmadan 15 dakika önce hatırlatırım',
    add: 'Eşya ekle',
    today: 'Bugün yanına al',
    others: 'Diğer günler',
    emptyTitle: 'Çantan boş görünüyor',
    emptyText: 'Yanından ayırmak istemediğin ilk eşyayı ekle.',
    emptyAction: 'İlk eşyayı ekle',
  },
  routine: {
    section: 'routines',
    intro: 'Alışkanlıklarını izler, saatini sana göre öneririm',
    add: 'Rutin ekle',
    today: 'Bugünkü rutinler',
    others: 'Diğer günler',
    emptyTitle: 'Yeni bir alışkanlığa ne dersin?',
    emptyText: 'Küçük başla: günde bir bardak su bile olur.',
    emptyAction: 'İlk rutini ekle',
  },
} as const;

/** Eşyalar ve rutinler aynı davranışı paylaşır; yalnızca metin ve renk değişir. */
export function HabitsScreen({ kind }: { kind: HabitKind }) {
  const { data } = useAssistant();
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const text = TEXT[kind];
  const add = () => setEditing('new');
  const habits = (data?.habits ?? []).filter((h) => h.kind === kind);
  const today = habits.filter((h) => h.today);
  const done = today.filter((h) => h.done_today).length;
  const groups = [
    { title: text.today, hint: `${done}/${today.length} tamam`, habits: today },
    { title: text.others, hint: undefined, habits: habits.filter((h) => !h.today) },
  ].filter((g) => g.habits.length);

  return (
    <Screen>
      <PageHeader section={text.section} text={text.intro} addLabel={text.add} onAdd={add} />
      {!habits.length && (
        <Panel section={text.section} title={text.today}>
          <Empty
            section={text.section}
            title={text.emptyTitle}
            text={text.emptyText}
            action={text.emptyAction}
            onPress={add}
          />
        </Panel>
      )}
      {groups.map((g) => (
        <Panel key={g.title} section={text.section} title={g.title} hint={g.hint}>
          <Grid min={300}>
            {g.habits.map((h) => (
              <HabitCard key={h.id} habit={h} onEdit={() => setEditing(h)} />
            ))}
          </Grid>
        </Panel>
      ))}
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
