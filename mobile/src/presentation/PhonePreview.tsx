import { Monitor } from 'lucide-react-native';
import { createContext } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';

import { colors, shadow } from './theme';
import { Button } from './ui';

const WIDTH = 390;
const HEIGHT = 844;

/** Yalnızca web'de ve önizlemenin kendisinin içinde değilken. */
export const canPreviewPhone = Platform.OS === 'web' && window.self === window.top;

/** Önizlemeyi açan işlev; önizleme yapılamıyorsa null. */
export const PreviewContext = createContext<(() => void) | null>(null);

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
    backgroundColor: colors.hover,
  },
  phone: {
    width: WIDTH + 2,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    boxShadow: shadow.lifted,
  },
});
