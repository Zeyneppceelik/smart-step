import { useAssistant } from '../application/AssistantProvider';
import { api } from '../data/api';
import { daysUntil, expiryText, showDate } from '../domain/dates';
import type { Product } from '../domain/types';
import { colors } from './theme';
import { IconButton, Row } from './ui';

export function ProductRow({ product, onPress }: { product: Product; onPress?: () => void }) {
  const { run } = useAssistant();
  const days = daysUntil(product.expires_on);
  const close = (status: 'consumed' | 'wasted') => run(() => api.setProductStatus(product.id, status));
  return (
    <Row
      title={product.quantity ? `${product.name} (${product.quantity})` : product.name}
      detail={`${expiryText(days)}, ${showDate(product.expires_on)}`}
      tone={days < 0 ? 'danger' : days <= 3 ? 'warning' : undefined}
      onPress={onPress}
      trailing={
        <>
          <IconButton icon="restaurant-outline" label={`${product.name} tüketildi`} onPress={() => close('consumed')} />
          <IconButton icon="trash-outline" label={`${product.name} çöpe gitti`} color={colors.danger} onPress={() => close('wasted')} />
        </>
      }
    />
  );
}
