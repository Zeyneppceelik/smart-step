import { Monitor } from 'lucide-react-native';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { colors } from './theme';
import { Button } from './ui';

const WIDTH = 390;
const HEIGHT = 844;

/** Yalnızca web'de ve önizlemenin kendisinin içinde değilken. */
export const canPreviewPhone = Platform.OS === 'web' && window.self === window.top;

/**
 * Uygulamayı telefon boyutunda bir çerçevede açar. Ayrı bir pencere gibi
 * davrandığı için mobil menü, formlar ve bildirimler gerçek telefondaki gibi yerleşir.
 */
export function PhonePreview() {
  const { height } = useWindowDimensions();
  return (
    <View style={styles.page}>
      <Button
        small
        kind="outline"
        icon={Monitor}
        label="Web görünümüne dön"
        // Önizlemede yapılan değişiklikler ve olası çıkış ana pencereye de yansısın.
        onPress={() => window.location.reload()}
      />
      <View style={[styles.phone, { height: Math.min(HEIGHT, height - 96) + 2 }]}>
        <iframe
          title="Mobil görünüm"
          src={window.location.pathname}
          style={{ width: WIDTH, height: '100%', border: 'none' }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    backgroundColor: '#E9EEF4',
  },
  phone: {
    width: WIDTH + 2,
    borderWidth: 1,
    borderColor: '#B6C2D2',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
});
