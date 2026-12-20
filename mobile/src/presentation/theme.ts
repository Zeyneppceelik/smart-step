import { useWindowDimensions } from 'react-native';

/**
 * Renk yalnızca anlam taşır: yeşil seçili/ana eylem/tamamlandı,
 * turuncu yaklaşan tarih, kırmızı geciken veya acil.
 */
export const colors = {
  background: '#F4F5F4',
  surface: '#FFFFFF',
  hover: '#F0F2F0',
  ink: '#1F2622',
  muted: '#626C66',
  line: '#E1E5E2',
  control: '#87928B',
  primary: '#3D7A5A',
  primarySoft: '#E4EEE8',
  warning: '#A05A00',
  danger: '#B5372F',
  dangerSoft: '#FAECEA',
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
