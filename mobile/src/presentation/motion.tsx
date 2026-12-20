import { useEffect, useRef, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

/** Web'de yerel sürücü yok; orada JS tarafında çalışır. */
const useNativeDriver = Platform.OS !== 'web';
const ease = Easing.bezier(0.2, 0.7, 0.3, 1);

// "Hareketi azalt" açıksa animasyonlar anında biter.
let reduced = false;
AccessibilityInfo.isReduceMotionEnabled().then((value) => (reduced = value));
AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => (reduced = value));

export const duration = (ms: number) => (reduced ? 0 : ms);

/** Bileşen ilk çizildiğinde 0'dan 1'e giden değer. */
export function useAppear(delay = 0, ms = 240) {
  const value = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(value, {
      toValue: 1,
      duration: duration(ms),
      delay: reduced ? 0 : delay,
      easing: ease,
      useNativeDriver,
    }).start();
  }, [value, delay, ms]);
  return value;
}

/** Hafif bir kaymayla görünür. Sayfa ve bölüm girişlerinde kullanılır. */
export function Reveal(props: {
  delay?: number;
  /** Başlangıçtaki dikey kayma (px); yukarıdan gelmesi için eksi verin. */
  offset?: number;
  scale?: number;
  ms?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { offset = 6, scale } = props;
  const value = useAppear(props.delay, props.ms);
  const translateY = value.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] });
  const transform = scale
    ? [{ translateY }, { scale: value.interpolate({ inputRange: [0, 1], outputRange: [scale, 1] }) }]
    : [{ translateY }];
  return <Animated.View style={[props.style, { opacity: value, transform }]}>{props.children}</Animated.View>;
}

/** `on` true olduğunda içeriği kısa bir yaylanmayla büyütür (onay kutusu). */
export function Pop({ on, children }: { on: boolean; children: ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;
    scale.setValue(on ? 0.75 : 0.9);
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 220, useNativeDriver }).start();
  }, [on, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/** Değer değiştikçe yumuşak geçen yüzde çubuğu. */
export function useSmooth(target: number, ms = 400) {
  const value = useRef(new Animated.Value(target)).current;
  useEffect(() => {
    Animated.timing(value, {
      toValue: target,
      duration: duration(ms),
      easing: ease,
      useNativeDriver: false, // genişlik yerel sürücüyle canlandırılamaz
    }).start();
  }, [value, target, ms]);
  return value;
}

/**
 * Web'de üzerine gelme ve basma renklerinin anında değil, kısa bir geçişle
 * değişmesi için. react-native-web bu özellikleri CSS'e aktarır.
 */
export const webTransition = (Platform.OS === 'web'
  ? {
      transitionProperty: 'background-color, border-color, color, transform',
      transitionDuration: '140ms',
      transitionTimingFunction: 'ease-out',
    }
  : {}) as ViewStyle;
