import { useWindowDimensions } from 'react-native';

export const colors = {
  background: '#F4F5FD',
  surface: '#FFFFFF',
  ink: '#1D1B38',
  muted: '#5F5D7A',
  line: '#E3E4F2',
  danger: '#C42B45',
  dangerSoft: '#FFE4E8',
  warning: '#A84300',
  warningSoft: '#FFEBD6',
  success: '#0A7850',
  successSoft: '#DBF7E9',
};

/** Her bölümün kendi kimliği: vurgu, pastel zemin ve gradient. */
export const tones = {
  violet: { main: '#6540E8', soft: '#ECE7FF', gradient: ['#7446F2', '#4A63E7'] },
  blue: { main: '#1F62D6', soft: '#E0ECFF', gradient: ['#2459D3', '#3B7FEE'] },
  turquoise: { main: '#077585', soft: '#D8F4F7', gradient: ['#056A7B', '#0C8F9D'] },
  mint: { main: '#0A7850', soft: '#DBF7E9', gradient: ['#08704A', '#128F62'] },
  orange: { main: '#B84A00', soft: '#FFE9D4', gradient: ['#B34600', '#D9660C'] },
} as const satisfies Record<string, { main: string; soft: string; gradient: [string, string] }>;

export type Tone = keyof typeof tones;

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
};

export const shadow = {
  card: '0px 6px 20px rgba(52, 46, 120, 0.07)',
  raised: '0px 12px 28px rgba(52, 46, 120, 0.15)',
};

export function useLayout() {
  const { width } = useWindowDimensions();
  return {
    sidebar: width >= 900, // masaüstü: alt menü yerine yan menü
    twoColumns: width >= 1100,
    compact: width < 600,
  };
}
