import { History } from 'lucide-react-native';
import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { daysUntil } from '../../domain/dates';
import { SOON_DAYS } from '../../domain/today';
import type { Product } from '../../domain/types';
import { ProductForm } from '../../presentation/forms/ProductForm';
import { Hero } from '../../presentation/Hero';
import { sections } from '../../presentation/icons';
import { ClosedProductRow, ProductRow } from '../../presentation/rows';
import { Empty, Panel, Screen } from '../../presentation/ui';

const RECENT_CLOSED = 20;

export default function Products() {
  const { data } = useAssistant();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const add = () => setEditing('new');
  const products = data?.products ?? [];
  // Sunucu son kullanma tarihine göre sıralı gönderir.
  const active = products.filter((p) => p.status === 'active');
  const soon = active.filter((p) => daysUntil(p.expires_on) <= SOON_DAYS);
  const fresh = active.filter((p) => daysUntil(p.expires_on) > SOON_DAYS);
  const closed = products.filter((p) => p.status !== 'active').slice(-RECENT_CLOSED).reverse();
  const groups = [
    { title: 'Tarihi yaklaşan', list: soon },
    { title: 'Diğer ürünler', list: fresh },
  ].filter((g) => g.list.length);

  return (
    <Screen>
      <Hero
        title="Ürünler"
        text="Son kullanma tarihi yaklaşınca hatırlatılır, israf azalır."
        action={{ label: 'Ürün ekle', onPress: add }}
      />
      {!active.length && (
        <Panel {...sections.products} title="Elindekiler" footer="Buzdolabındakileri ekleyerek başla" add={{ label: 'Ürün ekle', onPress: add }}>
          <Empty text="Takip edilen ürün yok." />
        </Panel>
      )}
      {groups.map(({ title, list }) => (
        <Panel key={title} {...sections.products} title={title} badge={`${list.length}`}>
          {list.map((p) => (
            <ProductRow key={p.id} actions product={p} onEdit={() => setEditing(p)} />
          ))}
        </Panel>
      ))}
      {closed.length > 0 && (
        <Panel title="Geçmiş" icon={History} tone="sky">
          {closed.map((p) => (
            <ClosedProductRow key={p.id} product={p} />
          ))}
        </Panel>
      )}
      {editing && (
        <ProductForm product={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </Screen>
  );
}
