import { Backpack, CalendarDays, ListTodo, Refrigerator, Repeat, type LucideIcon } from 'lucide-react-native';

export type Section = 'today' | 'tasks' | 'items' | 'routines' | 'products';

export const sections: Record<Section, { title: string; icon: LucideIcon }> = {
  today: { title: 'Bugün', icon: CalendarDays },
  tasks: { title: 'Görevler', icon: ListTodo },
  items: { title: 'Eşyalar', icon: Backpack },
  routines: { title: 'Rutinler', icon: Repeat },
  products: { title: 'Ürünler', icon: Refrigerator },
};
