import { Footprints } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadow } from './theme';
import { Icon, Txt } from './ui';
import { fx, tile } from './web';

/** Ayak izi ikonlu marka; `small` mobil üst çubuk için. */
export function Logo({ small = false }: { small?: boolean }) {
  const size = small ? 36 : 44;
  return (
    <View style={styles.logo}>
      <View {...tile()} style={[styles.mark, { width: size, height: size }]}>
        <View {...fx('step')}>
          <Icon as={Footprints} size={small ? 18 : 22} color="#FFFFFF" />
        </View>
      </View>
      <View>
        <Txt weight="display" size={small ? 20 : 22} color={colors.ink}>
          Smart Step
        </Txt>
        {!small && (
          <Txt size={12} weight="semibold" color={colors.primary}>
            Günlük Planlayıcı
          </Txt>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  logo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: {
    borderRadius: radius.card,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadow.soft,
  },
});
