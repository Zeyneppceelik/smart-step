import { RotateCcw } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import { daysUntil } from '../../domain/dates';
import { SOON_DAYS } from '../../domain/today';
import type { Product } from '../../domain/types';
import { ProductCard } from '../../presentation/cards';
import { ProductForm } from '../../presentation/forms/ProductForm';
import { productIcon } from '../../presentation/icons';
import { colors } from '../../presentation/theme';
import { Button, Empty, Grid, IconTile, PageHeader, Panel, Screen, Txt } from '../../presentation/ui';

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
    { title: 'Önce bunları tüket', list: soon },
    { title: 'Daha zamanı var', list: fresh },
  ].filter((g) => g.list.length);
  const intro = soon.length
    ? `${active.length} ürünün ${soon.length} tanesinin tarihi yaklaştı`
    : active.length
      ? `${active.length} ürün takipte, acele eden yok`
      : 'Gıda israfını birlikte azaltalım';

  return (
    <Screen>
      <PageHeader section="products" text={intro} addLabel="Ürün ekle" onAdd={add} />
      {!active.length && (
        <Panel section="products" title="Elindekiler">
          <Empty
            section="products"
            title="Dolabın boş görünüyor"
            text="Aldığın ürünleri ekle, tarihi geçmeden haber vereyim."
            action="Yeni ürün yaz"
            onPress={add}
          />
        </Panel>
      )}
      {groups.map(({ title, list }) => (
        <Panel key={title} section="products" title={title} hint={`${list.length} ürün`}>
          <Grid min={290}>
            {list.map((p) => (
              <ProductCard key={p.id} product={p} onEdit={() => setEditing(p)} />
            ))}
          </Grid>
        </Panel>
      ))}
      {closed.length > 0 && (
        <Panel section="products" title="Geçmiş">
          <Grid min={290}>
            {closed.map((p) => (
              <ClosedProduct key={p.id} product={p} />
            ))}
          </Grid>
        </Panel>
      )}
      {editing && (
        <ProductForm product={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
    </Screen>
  );
}

function ClosedProduct({ product }: { product: Product }) {
  const { run } = useAssistant();
  const consumed = product.status === 'consumed';
  const color = consumed ? colors.success : colors.danger;
  return (
    <View style={styles.closed}>
      <IconTile
        icon={productIcon(product.name)}
        color={color}
        background={consumed ? colors.successSoft : colors.dangerSoft}
      />
      <View style={styles.grow}>
        <Txt weight="medium">{product.name}</Txt>
        <Txt size={13} weight="medium" color={color}>
          {consumed ? 'Tüketildi' : 'Çöpe gitti'}
        </Txt>
      </View>
      <Button
        small
        kind="ghost"
        icon={RotateCcw}
        label="Geri al"
        accessibilityLabel={`${product.name} geri al`}
        onPress={() => run(() => api.setProductStatus(product.id, 'active'))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  closed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 12,
    backgroundColor: colors.background,
  },
});
