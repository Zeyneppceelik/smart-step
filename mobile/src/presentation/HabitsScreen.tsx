import { useState } from 'react';

import { useAssistant } from '../application/AssistantProvider';
import type { Habit, HabitKind } from '../domain/types';
import { HabitForm } from './forms/HabitForm';
import { sections } from './icons';
import { HabitRow } from './rows';
import { Empty, PageHeader, Panel, Screen } from './ui';

const TEXT = {
  item: {
    section: sections.items,
    intro: 'Evden çıkmadan 15 dakika önce hatırlatılır.',
    add: 'Eşya ekle',
    emptyTitle: 'Henüz eşya eklemedin.',
    emptyText: 'Anahtar, cüzdan ya da kimlik gibi unutmak istemediklerini yaz.',
    emptyAction: 'İlk eşyayı ekle',
  },
  routine: {
    section: sections.routines,
    intro: 'Tekrar eden işlerin ve ne kadar düzenli gittikleri.',
    add: 'Rutin ekle',
    emptyTitle: 'Henüz rutin eklemedin.',
    emptyText: 'Her gün ya da haftanın belirli günlerinde yaptığın bir işle başla.',
    emptyAction: 'İlk rutini ekle',
  },
};

/** Eşyalar ve rutinler aynı davranışı paylaşır; yalnızca metinler değişir. */
export function HabitsScreen({ kind }: { kind: HabitKind }) {
  const { data } = useAssistant();
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const text = TEXT[kind];
  const add = () => setEditing('new');
  const habits = (data?.habits ?? []).filter((h) => h.kind === kind);
  const today = habits.filter((h) => h.today);
  const groups = [
    { title: 'Bugün', note: `${today.filter((h) => h.done_today).length}/${today.length}`, list: today },
    { title: 'Diğer günler', note: undefined, list: habits.filter((h) => !h.today) },
  ].filter((g) => g.list.length);

  return (
    <Screen>
      <PageHeader title={text.section.title} text={text.intro} add={{ label: text.add, onPress: add }} />
      {!habits.length && (
        <Panel title="Bugün">
          <Empty
            icon={text.section.icon}
            title={text.emptyTitle}
            text={text.emptyText}
            action={text.emptyAction}
            onPress={add}
          />
        </Panel>
      )}
      {groups.map((g) => (
        <Panel key={g.title} title={g.title} note={g.note}>
          {g.list.map((h) => (
            <HabitRow key={h.id} full habit={h} onEdit={() => setEditing(h)} />
          ))}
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
