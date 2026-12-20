import type { Priority } from '../domain/types';
import { colors, tones } from './theme';

export const priorities: Record<Priority, { label: string; color: string; soft: string }> = {
  high: { label: 'Yüksek', color: colors.danger, soft: colors.dangerSoft },
  normal: { label: 'Normal', color: tones.violet.main, soft: tones.violet.soft },
  low: { label: 'Düşük', color: tones.mint.main, soft: tones.mint.soft },
};
