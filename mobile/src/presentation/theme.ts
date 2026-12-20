import { useWindowDimensions } from 'react-native';

/**
 * Renk yalnızca anlam taşır: mavi seçili/ana eylem/tamamlandı,
 * turuncu yaklaşan tarih, kırmızı geciken veya acil.
 */
export const colors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  hover: '#F1F5F9',
  ink: '#0F172A',
  muted: '#5B6B82',
  line: '#E2E8F0',
  control: '#7C8BA1',
  primary: '#2563EB',
  primarySoft: '#EAF1FE',
  warning: '#B45309',
  warningSoft: '#FFFBF2',
  danger: '#C02626',
  dangerSoft: '#FEF3F2',
};

export const fonts = {
  regular: 'IBMPlexSans_400Regular',
  medium: 'IBMPlexSans_500Medium',
  semibold: 'IBMPlexSans_600SemiBold',
};

export const radius = { control: 6, panel: 8 };

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    sidebar: width >= 860, // geniş ekranda alt menü yerine yan menü
    twoColumns: width >= 1060,
    compact: width < 600,
  };
}
