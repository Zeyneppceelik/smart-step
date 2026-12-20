import { PartyPopper } from 'lucide-react-native';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, shadow } from './theme';
import { Txt } from './ui';

const Context = createContext<(message: string) => void>(() => undefined);
export const useToast = () => useContext(Context);

const VISIBLE_MS = 2200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const { top } = useSafeAreaInsets();
  const [message, setMessage] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const slide = useRef(new Animated.Value(0)).current;

  const move = useCallback(
    (toValue: number) =>
      Animated.timing(slide, { toValue, duration: 220, useNativeDriver: Platform.OS !== 'web' }),
    [slide],
  );
  const show = useCallback(
    (text: string) => {
      clearTimeout(timer.current);
      setMessage(text);
      move(1).start();
      timer.current = setTimeout(
        () => move(0).start(({ finished }) => finished && setMessage('')),
        VISIBLE_MS,
      );
    },
    [move],
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Context.Provider value={show}>
      {children}
      <View accessibilityLiveRegion="polite" style={[styles.area, { top: top + 16 }]}>
        {!!message && (
          <Animated.View
            style={[
              styles.toast,
              {
                opacity: slide,
                transform: [
                  { translateY: slide.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] }) },
                ],
              },
            ]}
          >
            <PartyPopper size={20} color="#FFC24B" />
            <Txt weight="medium" color="#FFFFFF">
              {message}
            </Txt>
          </Animated.View>
        )}
      </View>
    </Context.Provider>
  );
}

const styles = StyleSheet.create({
  area: { position: 'absolute', left: 16, right: 16, alignItems: 'center', pointerEvents: 'none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.ink,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    boxShadow: shadow.raised,
  },
});
