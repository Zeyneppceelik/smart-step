import { StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors } from './theme';
import { Txt } from './ui';

/** Yukarı çıkan iki basamak. */
export function Logo() {
  return (
    <View style={styles.logo}>
      <Svg width={24} height={24} viewBox="0 0 24 24" aria-hidden>
        <Rect width={24} height={24} rx={5} fill={colors.primary} />
        <Path
          d="M5 17.5h5v-5h5v-5h4.5"
          stroke="#FFFFFF"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
      <Txt size={16} weight="semibold">
        Smart Step
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center', gap: 9 },
});
