import { Check } from 'lucide-react-native';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { colors, shadow } from './theme';

const nativeDriver = Platform.OS !== 'web';

// Cihazda "hareketi azalt" açıksa animasyonlar anında tamamlanır.
let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled()
  .then((value) => (reduceMotion = value))
  .catch(() => undefined);
AccessibilityInfo.addEventListener('reduceMotionChanged', (value) => (reduceMotion = value));

const timing = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, {
    toValue,
    duration: reduceMotion ? 0 : duration,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: nativeDriver,
  });

/** Basınca hafifçe küçülen, fareyle üzerine gelince yükselen dokunma alanı. */
export function Touch(
  props: Omit<PressableProps, 'style' | 'children'> & {
    style?: StyleProp<ViewStyle>;
    lift?: boolean;
    children: ReactNode;
  },
) {
  const { style, lift, children, ...rest } = props;
  const scale = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      {...rest}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      onPressIn={() => timing(scale, 0.96, 90).start()}
      onPressOut={() => timing(scale, 1, 160).start()}
    >
      <Animated.View
        style={[
          style,
          hovered && !rest.disabled && (lift ? { boxShadow: shadow.raised } : { opacity: 0.85 }),
          { transform: [{ scale }, { translateY: hovered && lift ? -2 : 0 }] },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/** Hedef değere akıcı biçimde ilerleyen sayı. */
function useAnimatedNumber(target: number, duration = 700): number {
  const [shown, setShown] = useState(0);
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const id = value.addListener((v) => setShown(v.value));
    const animation = Animated.timing(value, {
      toValue: target,
      duration: reduceMotion ? 0 : duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => {
      animation.stop();
      value.removeListener(id);
    };
  }, [target, duration, value]);
  return shown;
}

export function ProgressBar(props: { value: number; color: string; track?: string; label: string }) {
  const shown = useAnimatedNumber(props.value);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={props.label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(props.value * 100) }}
      style={[styles.track, { backgroundColor: props.track ?? colors.line }]}
    >
      <View style={[styles.fill, { width: `${shown * 100}%`, backgroundColor: props.color }]} />
    </View>
  );
}

export function ProgressRing(props: {
  value: number;
  size: number;
  color: string;
  track: string;
  label: string;
  children: (percent: number) => ReactNode;
}) {
  const { value, size, color, track } = props;
  const shown = useAnimatedNumber(value);
  const stroke = size * 0.11;
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const circle = { cx: size / 2, cy: size / 2, r: radius, strokeWidth: stroke, fill: 'none' };
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={props.label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
      style={{ width: size, height: size }}
    >
      <Svg width={size} height={size} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle {...circle} stroke={track} />
        {shown > 0.005 && (
          <Circle
            {...circle}
            stroke={color}
            strokeLinecap="round"
            strokeDasharray={[length, length]}
            strokeDashoffset={length * (1 - shown)}
          />
        )}
      </Svg>
      <View style={styles.center}>{props.children(Math.round(shown * 100))}</View>
    </View>
  );
}

/** Tamamlandığında zıplayıp halka yayan onay işareti. Yalnızca görseldir. */
export function CheckMark({ done, color }: { done: boolean; color: string }) {
  const pop = useRef(new Animated.Value(1)).current;
  const burst = useRef(new Animated.Value(1)).current;
  const before = useRef(done);
  useEffect(() => {
    if (done && !before.current && !reduceMotion) {
      pop.setValue(0.5);
      burst.setValue(0);
      Animated.parallel([
        Animated.spring(pop, { toValue: 1, friction: 4, tension: 160, useNativeDriver: nativeDriver }),
        timing(burst, 1, 520),
      ]).start();
    }
    before.current = done;
  }, [done, pop, burst]);
  return (
    <View style={styles.checkBox}>
      <Animated.View
        style={[
          styles.burst,
          {
            borderColor: color,
            opacity: burst.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }),
            transform: [{ scale: burst.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.9] }) }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.check,
          { borderColor: done ? color : '#8F8DAA', transform: [{ scale: pop }] },
          done && { backgroundColor: color },
        ]}
      >
        {done && <Check size={17} color="#FFFFFF" strokeWidth={3.2} />}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  checkBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  burst: { position: 'absolute', width: 28, height: 28, borderRadius: 14, borderWidth: 3 },
  check: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
