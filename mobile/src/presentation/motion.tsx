import { useEffect, useRef, useState, type ReactNode } from 'react';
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
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// "Hareketi azalt" açıksa animasyonlar anında biter.
let reduced = false;
AccessibilityInfo.isReduceMotionEnabled().then((value) => (reduced = value));
AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => (reduced = value));

export const duration = (ms: number) => (reduced ? 0 : ms);

/** Bileşen ilk çizildiğinde 0'dan 1'e giden değer. */
export function useAppear(delay = 0, ms = 480) {
  const [value] = useState(() => new Animated.Value(reduced ? 1 : 0));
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

/** Hafif bir kayma ve büyümeyle görünür. Sayfa, kart ve menü girişlerinde kullanılır. */
export function Reveal(props: {
  delay?: number;
  /** Başlangıçtaki dikey kayma (px); yukarıdan gelmesi için eksi verin. */
  offset?: number;
  /** Yatay kayma; verilirse dikey kayma yapılmaz (yan menü). */
  x?: number;
  scale?: number;
  ms?: number;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const { offset = 10, scale = 0.99, x } = props;
  const value = useAppear(props.delay, props.ms);
  const move = (from: number) => value.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });
  const transform = [
    x === undefined ? { translateY: move(offset) } : { translateX: move(x) },
    { scale: value.interpolate({ inputRange: [0, 1], outputRange: [scale, 1] }) },
  ];
  return <Animated.View style={[props.style, { opacity: value, transform }]}>{props.children}</Animated.View>;
}

/** `on` true olduğunda içeriği kısa bir yaylanmayla büyütür (onay kutusu). */
export function Pop({ on, children }: { on: boolean; children: ReactNode }) {
  const [scale] = useState(() => new Animated.Value(1));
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

/** Değer her değiştiğinde içeriği bir an büyütüp bırakır (sayaçlar). */
export function Bump({ value, children }: { value: string | number; children: ReactNode }) {
  const [scale] = useState(() => new Animated.Value(1));
  const last = useRef(value);
  useEffect(() => {
    if (last.current === value) return;
    last.current = value;
    if (reduced) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.16, duration: 130, easing: ease, useNativeDriver }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 200, useNativeDriver }),
    ]).start();
  }, [value, scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/** Değer değiştikçe yumuşak geçen yüzde çubuğu. */
export function useSmooth(target: number, ms = 400) {
  const [value] = useState(() => new Animated.Value(target));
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
      transitionProperty: 'background-color, border-color, color, transform, box-shadow',
      transitionDuration: '180ms',
      transitionTimingFunction: 'ease-out',
    }
  : {}) as ViewStyle;
