import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import {
  addDays,
  isoDate,
  maskDate,
  parseDate,
  showDate,
} from '../../domain/dates';
import type { Product } from '../../domain/types';
import { ProductRow } from '../../presentation/ProductRow';
import { Chips, Empty, Field, FormModal, IconButton, Row, Screen, Section } from '../../presentation/ui';

const DATE_SHORTCUTS = [
  { value: 3, label: '3 gün' },
  { value: 7, label: '1 hafta' },
  { value: 30, label: '30 gün' },
];

function ProductForm({ product, onClose }: { product?: Product; onClose: () => void }) {
  const { run } = useAssistant();
  const [name, setName] = useState(product?.name ?? '');
  const [quantity, setQuantity] = useState(product?.quantity ?? '');
  const [date, setDate] = useState(product ? showDate(product.expires_on) : '');
  const [errors, setErrors] = useState<{ name?: string; date?: string }>({});

  const save = async () => {
    const expires = parseDate(date);
    const found = {
      name: name.trim() ? undefined : 'Ürünün adını yaz.',
      date: expires ? undefined : 'Tarihi GG.AA.YYYY biçiminde yaz.',
    };
    setErrors(found);
    if (!expires || found.name) return false;
    return run(() =>
      api.saveProduct({ name: name.trim(), quantity: quantity.trim(), expires_on: expires }, product?.id),
    );
  };

  return (
    <FormModal
      title={product ? 'Ürünü düzenle' : 'Yeni ürün'}
      onClose={onClose}
      onSave={save}
      onDelete={product && (() => run(() => api.deleteProduct(product.id)))}
    >
      <Field label="Ürün" value={name} onChangeText={setName} error={errors.name} placeholder="Süt" maxLength={120} />
      <Field label="Miktar (isteğe bağlı)" value={quantity} onChangeText={setQuantity} placeholder="1 L" maxLength={40} />
      <Field label="Son kullanma tarihi" value={date} onChangeText={(t) => setDate(maskDate(t))} error={errors.date} placeholder="GG.AA.YYYY" keyboardType="number-pad" />
      <Chips
        options={DATE_SHORTCUTS}
        selected={DATE_SHORTCUTS.map((s) => s.value).filter((n) => showDate(isoDate(addDays(new Date(), n))) === date)}
        onPress={(n) => setDate(showDate(isoDate(addDays(new Date(), n))))}
      />
    </FormModal>
  );
}

export default function Products() {
  const { data, run } = useAssistant();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const products = data?.products ?? [];
  const active = products.filter((p) => p.status === 'active');
  const closed = products.filter((p) => p.status !== 'active');

  return (
    <Screen
      title="Ürünler"
      subtitle="Bitirdiğinde çatal, attığında çöp simgesine dokun."
      action={<IconButton icon="add-circle" label="Ürün ekle" onPress={() => setEditing('new')} />}
    >
      <Section title="Elindekiler">
        {active.length ? (
          active.map((p) => <ProductRow key={p.id} product={p} onPress={() => setEditing(p)} />)
        ) : (
          <Empty text="Takip edilen ürün yok. Sağ üstteki + ile ekleyebilirsin." />
        )}
      </Section>
      {closed.length > 0 && (
        <Section title="Geçmiş">
          {closed.slice(-20).reverse().map((p) => (
            <Row
              key={p.id}
              title={p.name}
              detail={p.status === 'consumed' ? 'Tüketildi' : 'Çöpe gitti'}
              trailing={
                <IconButton
                  icon="arrow-undo-outline"
                  label={`${p.name} geri al`}
                  onPress={() => run(() => api.setProductStatus(p.id, 'active'))}
                />
              }
            />
          ))}
        </Section>
      )}
      {editing && <ProductForm product={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </Screen>
  );
}
