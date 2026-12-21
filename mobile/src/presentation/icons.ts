import { Backpack, ListChecks, RefreshCw, ShoppingBasket, Sun, type LucideIcon } from 'lucide-react-native';

import type { Tone } from './theme';
import type { Fx } from './web';

export type Section = 'today' | 'tasks' | 'items' | 'routines' | 'products';

/** Her bölümün adı, ikonu, pastel tonu ve ikonunun küçük hareketi. */
export const sections: Record<Section, { title: string; icon: LucideIcon; tone: Tone; fx: Fx }> = {
  today: { title: 'Bugün', icon: Sun, tone: 'mint', fx: 'sun' },
  tasks: { title: 'Görevler', icon: ListChecks, tone: 'sky', fx: 'bob' },
  items: { title: 'Eşyalar', icon: Backpack, tone: 'blush', fx: 'swing' },
  routines: { title: 'Rutinler', icon: RefreshCw, tone: 'mint', fx: 'spin' },
  products: { title: 'Ürünler', icon: ShoppingBasket, tone: 'peach', fx: 'bob' },
};
