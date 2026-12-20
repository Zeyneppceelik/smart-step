import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { daysUntil, isoDate } from '../../domain/dates';
import { compareTasks, isLate } from '../../domain/today';
import type { Task } from '../../domain/types';
import { TaskCard } from '../../presentation/cards';
import { TaskForm } from '../../presentation/forms/TaskForm';
import { Empty, Grid, PageHeader, Panel, Screen } from '../../presentation/ui';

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
      <PageHeader
        section="tasks"
        text={open.length ? `${open.length} görev seni bekliyor` : 'Bekleyen görevin yok'}
        addLabel="Görev ekle"
        onAdd={add}
      />
      {!open.length && (
        <Panel section="tasks" title="Yapılacaklar">
          <Empty
            section="tasks"
            title="Listen tertemiz"
            text="Aklındaki işi ekle, zamanı gelince hatırlatayım."
            action="Yeni görev yaz"
            onPress={add}
          />
        </Panel>
      )}
      {groups.map(({ title, list }) => (
        <Panel key={title} section="tasks" title={title} hint={`${list.length} görev`}>
          <Grid min={300}>
            {list.map((t) => (
              <TaskCard key={t.id} task={t} onEdit={() => setEditing(t)} />
            ))}
          </Grid>
        </Panel>
      ))}
      {editing && (
        <TaskForm task={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </Screen>
  );
}
