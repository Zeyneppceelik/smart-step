import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { daysUntil } from '../../domain/dates';
import { SOON_DAYS } from '../../domain/today';
import type { Product } from '../../domain/types';
import { ProductForm } from '../../presentation/forms/ProductForm';
import { sections } from '../../presentation/icons';
import { ClosedProductRow, ProductRow } from '../../presentation/rows';
import { Empty, PageHeader, Panel, Screen } from '../../presentation/ui';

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
      <PageHeader
        title="Ürünler"
        text="Son kullanma tarihi yaklaşınca hatırlatılır."
        add={{ label: 'Ürün ekle', onPress: add }}
      />
      {!active.length && (
        <Panel title="Elindekiler">
          <Empty
            icon={sections.products.icon}
            title="Takip edilen ürün yok."
            text="Aldığın ürünleri son kullanma tarihiyle ekle."
            action="Yeni ürün yaz"
            onPress={add}
          />
        </Panel>
      )}
      {groups.map(({ title, list }) => (
        <Panel key={title} title={title} note={`${list.length}`}>
          {list.map((p) => (
            <ProductRow key={p.id} product={p} onEdit={() => setEditing(p)} />
          ))}
        </Panel>
      ))}
      {closed.length > 0 && (
        <Panel title="Geçmiş">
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
