import { useState } from 'react';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import { addDays, isoDate, maskDate, parseDate, showDate } from '../../domain/dates';
import type { Product } from '../../domain/types';
import { FormSheet } from '../Sheet';
import { Chips, Field } from '../ui';

const DATE_SHORTCUTS = [
  { value: 3, label: '3 gün' },
  { value: 7, label: '1 hafta' },
  { value: 30, label: '30 gün' },
];

const inDays = (n: number) => showDate(isoDate(addDays(new Date(), n)));

export function ProductForm({ product, onClose }: { product?: Product; onClose: () => void }) {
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
      api.saveProduct(
        { name: name.trim(), quantity: quantity.trim(), expires_on: expires },
        product?.id,
      ),
    );
  };

  return (
    <FormSheet
      title={product ? 'Ürünü düzenle' : 'Yeni ürün'}
      tone="orange"
      onClose={onClose}
      onSave={save}
      onDelete={product && (() => run(() => api.deleteProduct(product.id)))}
    >
      <Field
        label="Ürün"
        value={name}
        onChangeText={setName}
        error={errors.name}
        placeholder="Süt"
        maxLength={120}
      />
      <Field
        label="Miktar (isteğe bağlı)"
        value={quantity}
        onChangeText={setQuantity}
        placeholder="1 L"
        maxLength={40}
      />
      <Field
        label="Son kullanma tarihi"
        value={date}
        onChangeText={(t) => setDate(maskDate(t))}
        error={errors.date}
        placeholder="GG.AA.YYYY"
        keyboardType="number-pad"
      />
      <Chips
        tone="orange"
        options={DATE_SHORTCUTS}
        selected={DATE_SHORTCUTS.map((s) => s.value).filter((n) => inDays(n) === date)}
        onPress={(n) => setDate(inDays(n))}
      />
    </FormSheet>
  );
}
