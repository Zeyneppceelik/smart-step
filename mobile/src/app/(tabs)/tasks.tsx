import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { daysUntil, isoDate } from '../../domain/dates';
import { compareTasks, isLate } from '../../domain/today';
import type { Task } from '../../domain/types';
import { TaskForm } from '../../presentation/forms/TaskForm';
import { Hero } from '../../presentation/Hero';
import { sections } from '../../presentation/icons';
import { TaskRow } from '../../presentation/rows';
import { Empty, Panel, Screen } from '../../presentation/ui';

const RECENT_DONE = 20;

function groupOf(task: Task, now: Date): string {
  if (!task.due_at) return 'Tarihsiz';
  if (isLate(task, now)) return 'Geciken';
  return daysUntil(isoDate(new Date(task.due_at)), now) === 0 ? 'Bugün' : 'Yaklaşan';
}

export default function Tasks() {
  const { data } = useAssistant();
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const add = () => setEditing('new');
  const now = new Date();
  const tasks = data?.tasks ?? [];
  const open = tasks.filter((t) => !t.completed_at).sort(compareTasks);
  const done = tasks
    .filter((t) => t.completed_at)
    .sort((a, b) => Date.parse(b.completed_at!) - Date.parse(a.completed_at!))
    .slice(0, RECENT_DONE);
  const groups = ['Geciken', 'Bugün', 'Yaklaşan', 'Tarihsiz']
    .map((title) => ({ title, list: open.filter((t) => groupOf(t, now) === title) }))
    .concat({ title: 'Son tamamlananlar', list: done })
    .filter((g) => g.list.length);

  return (
    <Screen>
      <Hero
        title="Görevler"
        text={open.length ? `${open.length} açık görev. Zamanı gelince hatırlatılır.` : 'Açık görevin yok.'}
        action={{ label: 'Görev ekle', onPress: add }}
      />
      {!open.length && (
        <Panel {...sections.tasks} title="Yapılacaklar" footer="Yeni bir görev yazarak başla" add={{ label: 'Görev ekle', onPress: add }}>
          <Empty text="Açık görev yok." />
        </Panel>
      )}
      {groups.map(({ title, list }) => (
        <Panel key={title} {...sections.tasks} title={title} badge={`${list.length}`}>
          {list.map((t) => (
            <TaskRow key={t.id} task={t} onEdit={() => setEditing(t)} />
          ))}
        </Panel>
      ))}
      {editing && (
        <TaskForm task={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </Screen>
  );
}
