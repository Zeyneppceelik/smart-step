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
  const total = tasks.length + habits.length;
  const done = doneTasks + habits.filter((h) => h.done_today).length;
  return {
    tasks,
    doneTasks,
    items: habits.filter((h) => h.kind === 'item'),
    routines: habits.filter((h) => h.kind === 'routine'),
    products,
    total,
    done,
    progress: total ? done / total : 0,
  };
}

export function greeting(hour: number): string {
  if (hour < 5) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

export function motivation(done: number, total: number): string {
  if (!total) return 'Bugün sakin. Yeni bir şey planlamak için güzel bir an.';
  if (done === total) return 'Harikasın, bugünkü her şeyi tamamladın!';
  if (!done) return 'Küçük bir adımla başla, gerisi gelir.';
  if (done / total < 0.5) return 'Güzel başladın, böyle devam et.';
  return `Çok az kaldı, yalnızca ${total - done} iş var.`;
}
