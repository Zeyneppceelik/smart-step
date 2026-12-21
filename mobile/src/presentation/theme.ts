import { useWindowDimensions } from 'react-native';

/** Adaçayı yeşili ana renk, bölümleri ayıran dört pastel ton. */
export const colors = {
  background: '#F4F7F4',
  surface: '#FFFFFF',
  /** Kart içindeki satırların zemini. */
  tint: '#EDF2EE',
  hover: '#E4EBE6',
  ink: '#191C1B',
  muted: '#38433F',
  faint: '#65716C',
  line: '#C8D5CE',
  control: '#65716C',
  primary: '#276B5B',
  primaryHover: '#3C8472',
  primarySoft: '#CBEAD9',
  onPrimarySoft: '#134232',
  secondary: '#B8DDD0',
  onSecondary: '#1A342B',
  hero: '#D4EBE0',
  onHero: '#132B23',
  heroShape: '#B8DDD0',
  warning: '#8C483E',
  warningSoft: '#FCE0C2',
  danger: '#BA1A1A',
  dangerSoft: '#FFDAD6',
  inverse: '#2E3130',
  onInverse: '#F0F1EF',
};

export type Tone = 'sky' | 'mint' | 'blush' | 'peach';

/** Her bölümün kendi pastel zemini ve üzerindeki yazı rengi. */
export const tones: Record<Tone, { bg: string; fg: string }> = {
  sky: { bg: '#CFE8F7', fg: '#153E59' },
  mint: { bg: '#CBEAD9', fg: '#134232' },
  blush: { bg: '#F4D7E2', fg: '#5E283D' },
  peach: { bg: '#FCE0C2', fg: '#63370E' },
};

export const fonts = {
  regular: 'Lato_400Regular',
  medium: 'Lato_700Bold',
  semibold: 'Lato_700Bold',
  display: 'CrimsonPro_600SemiBold',
  mono: 'SplineSansMono_500Medium',
  monoBold: 'SplineSansMono_600SemiBold',
};

export const radius = { control: 10, row: 12, card: 16, panel: 24 };

export const shadow = {
  soft: '0px 2px 12px -4px rgba(49, 99, 87, 0.06)',
  lifted: '0px 16px 32px -10px rgba(49, 99, 87, 0.14)',
};

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    sidebar: width >= 860, // geniş ekranda alt menü yerine yan menü
    twoColumns: width >= 1060,
    compact: width < 600,
  };
}
