import { daysUntil, isoDate } from './dates';
import type { Habit, Priority, Product, Task } from './types';

export const SOON_DAYS = 3;
export const URGENT_DAYS = 1;

const PRIORITY_ORDER: Record<Priority, number> = { high: 0, normal: 1, low: 2 };

export const isLate = (task: Task, now: Date) =>
  !task.completed_at && !!task.due_at && new Date(task.due_at) < now;

/** Bekleyenler önce; sonra öncelik, sonra tarih. */
export function compareTasks(a: Task, b: Task): number {
  return (
    Number(!!a.completed_at) - Number(!!b.completed_at) ||
    PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
    (a.due_at ? Date.parse(a.due_at) : Infinity) - (b.due_at ? Date.parse(b.due_at) : Infinity) ||
    a.id - b.id
  );
}

/** Bugünün özeti: geciken ve bugünkü görevler, bugünkü eşya/rutinler, tarihi yaklaşan ürünler. */
export function summarize(data: { tasks: Task[]; habits: Habit[]; products: Product[] }, now: Date) {
  const today = isoDate(now);
  const tasks = data.tasks
    .filter((t) =>
      t.completed_at
        ? isoDate(new Date(t.completed_at)) === today
        : !!t.due_at && daysUntil(isoDate(new Date(t.due_at)), now) <= 0,
    )
    .sort(compareTasks);
  const habits = data.habits.filter((h) => h.today);
  const products = data.products.filter(
    (p) => p.status === 'active' && daysUntil(p.expires_on, now) <= SOON_DAYS,
  );
  const doneTasks = tasks.filter((t) => t.completed_at).length;
  return {
    tasks,
    doneTasks,
    items: habits.filter((h) => h.kind === 'item'),
    routines: habits.filter((h) => h.kind === 'routine'),
    products,
    total: tasks.length + habits.length,
  };
}

export function greeting(hour: number): string {
  if (hour < 5) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

/** Günün durumunu en fazla iki cümleyle anlatır. */
export function dayNote(day: ReturnType<typeof summarize>, now: Date): string {
  const open = day.tasks.length - day.doneTasks;
  const late = day.tasks.filter((t) => isLate(t, now)).length;
  const urgent = day.products.filter((p) => daysUntil(p.expires_on, now) <= URGENT_DAYS).length;
  const notes: string[] = [];

  if (open) notes.push(`Bugün seni bekleyen ${open} görev var${late ? `, ${late} tanesi gecikti` : ''}.`);
  else if (day.doneTasks) notes.push('Bugünkü görevlerin bitti.');
  if (day.items.some((h) => !h.done_today)) {
    notes.push('Evden çıkmadan önce eşyalarını kontrol etmeyi unutma.');
  }
  if (urgent) notes.push(`${urgent} ürünün süresi doldu ya da dolmak üzere.`);
  if (notes.length) return notes.slice(0, 2).join(' ');
  if (day.routines.some((h) => !h.done_today)) return 'Bugün yalnızca rutinlerin kaldı.';
  return day.total ? 'Bugün için her şey tamam.' : 'Bugün için planlanmış bir şey yok.';
}
