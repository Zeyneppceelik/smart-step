export type User = { id: number; email: string; name: string; timezone: string };

export type Priority = 'low' | 'normal' | 'high';

export type Task = {
  id: number;
  title: string;
  notes: string;
  due_at: string | null;
  priority: Priority;
  label: string;
  completed_at: string | null;
};

export type HabitKind = 'item' | 'routine';

export type Habit = {
  id: number;
  kind: HabitKind;
  title: string;
  days: number[]; // 0 = Pazartesi
  time: string;
  today: boolean;
  done_today: boolean;
  streak: number;
  missed: number;
  scheduled: number;
};

export type ProductStatus = 'active' | 'consumed' | 'wasted';

export type Product = {
  id: number;
  name: string;
  quantity: string;
  expires_on: string;
  status: ProductStatus;
};

export type Reminder = {
  type: 'task' | 'item' | 'routine' | 'product';
  title: string;
  message: string;
  remind_at: string;
  priority: 'normal' | 'high';
};

export type Suggestion = {
  type: 'move_time' | 'forgetful' | 'waste';
  message: string;
  habit_id: number | null;
  new_time: string | null;
};

export type TaskInput = Pick<Task, 'title' | 'notes' | 'due_at' | 'priority' | 'label'>;
export type HabitInput = Pick<Habit, 'kind' | 'title' | 'days' | 'time'>;
export type ProductInput = Pick<Product, 'name' | 'quantity' | 'expires_on'>;
