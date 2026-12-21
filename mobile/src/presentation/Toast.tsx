import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Reveal } from './motion';
import { colors, radius, shadow, useLayout } from './theme';
import { Txt } from './ui';

type Show = (message: string, undo: () => unknown) => void;

const Context = createContext<Show>(() => undefined);
/** Kısa süre görünen, yapılan işlemi geri almaya yarayan bildirim. */
export const useToast = () => useContext(Context);

const VISIBLE_MS = 5000;
const TAB_BAR_HEIGHT = 62;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const { sidebar } = useLayout();
  const [toast, setToast] = useState<{ id: number; message: string; undo: () => unknown } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = useCallback<Show>((message, undo) => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, undo });
    timer.current = setTimeout(() => setToast(null), VISIBLE_MS);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const undo = () => {
    toast?.undo();
    setToast(null);
  };
  return (
    <Context.Provider value={show}>
      {children}
      <View
        accessibilityLiveRegion="polite"
        style={[
          styles.area,
          sidebar ? styles.areaWide : { bottom: bottom + 16 + TAB_BAR_HEIGHT },
        ]}
      >
        {toast && (
          <Reveal key={toast.id} offset={16} scale={0.94} ms={360} style={styles.toast}>
            <Txt size={14} color={colors.onInverse} style={styles.message}>
              {toast.message}
            </Txt>
            <Pressable accessibilityRole="button" accessibilityLabel="Geri al" hitSlop={12} onPress={undo}>
              <Txt size={14} weight="semibold" color="#9DD1C2">
                Geri al
              </Txt>
            </Pressable>
          </Reveal>
        )}
      </View>
    </Context.Provider>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', left: 16, right: 16, alignItems: 'center', pointerEvents: 'box-none' },
  areaWide: { left: undefined, right: 24, bottom: 24, alignItems: 'flex-end' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    maxWidth: 420,
    backgroundColor: colors.inverse,
    borderRadius: radius.card,
    paddingHorizontal: 18,
    paddingVertical: 12,
    boxShadow: shadow.lifted,
  },
  message: { flexShrink: 1 },
});
