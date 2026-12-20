import { LinearGradient } from 'expo-linear-gradient';
import { Plus, RotateCcw, X, type LucideIcon } from 'lucide-react-native';
import { Children, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { Illustration } from './Illustration';
import { sections, type Section } from './icons';
import { Touch } from './motion';
import { colors, fonts, shadow, tones, useLayout, type Tone } from './theme';

export function Txt(
  props: TextProps & { size?: number; weight?: keyof typeof fonts; color?: string },
) {
  const { size = 15, weight = 'regular', color = colors.ink, style, ...rest } = props;
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts[weight], fontSize: size, lineHeight: Math.round(size * 1.45), color },
        style,
      ]}
    />
  );
}

export const Heading = (props: Parameters<typeof Txt>[0]) => (
  <Txt accessibilityRole="header" weight="semibold" size={18} {...props} />
);

export function Button(props: {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  tone?: Tone | 'danger';
  kind?: 'solid' | 'soft' | 'ghost' | 'white';
  small?: boolean;
  busy?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { label, icon: Icon, tone = 'violet', kind = 'solid', small = false, busy = false } = props;
  const { main, soft } =
    tone === 'danger' ? { main: colors.danger, soft: colors.dangerSoft } : tones[tone];
  const [background, text] = {
    solid: [main, '#FFFFFF'],
    soft: [soft, main],
    ghost: ['transparent', main],
    white: ['#FFFFFF', main],
  }[kind];
  const disabled = busy || props.disabled;
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      disabled={disabled}
      hitSlop={small ? 4 : 0}
      onPress={props.onPress}
      style={[
        styles.button,
        small && styles.buttonSmall,
        { backgroundColor: background, opacity: disabled ? 0.6 : 1 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={text} />
      ) : (
        <>
          {Icon && <Icon size={small ? 16 : 20} color={text} strokeWidth={2.3} />}
          <Txt weight="semibold" size={small ? 13 : 15} color={text}>
            {label}
          </Txt>
        </>
      )}
    </Touch>
  );
}

export function IconButton(props: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  color?: string;
  background?: string;
}) {
  const { icon: Icon, color = colors.muted, background = 'transparent' } = props;
  return (
    <Touch
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={[styles.iconButton, { backgroundColor: background }]}
    >
      <Icon size={22} color={color} />
    </Touch>
  );
}

export function IconTile(props: { icon: LucideIcon; color: string; background: string; size?: number }) {
  const { icon: Icon, size = 44 } = props;
  return (
    <View
      style={[
        styles.center,
        { width: size, height: size, borderRadius: size * 0.34, backgroundColor: props.background },
      ]}
    >
      <Icon size={size * 0.5} color={props.color} strokeWidth={2.1} />
    </View>
  );
}

export function Badge(props: { label: string; color: string; background: string; icon?: LucideIcon }) {
  const { icon: Icon } = props;
  return (
    <View style={[styles.badge, { backgroundColor: props.background }]}>
      {Icon && <Icon size={13} color={props.color} strokeWidth={2.6} />}
      <Txt size={12} weight="semibold" color={props.color}>
        {props.label}
      </Txt>
    </View>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Txt weight="medium" size={14}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#77759A"
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          styles.input,
          input.multiline && styles.multiline,
          focused && { borderColor: tones.violet.main },
          !!error && { borderColor: colors.danger },
        ]}
      />
      {!!error && (
        <Txt size={13} color={colors.danger}>
          {error}
        </Txt>
      )}
    </View>
  );
}

export function Chips<T extends string | number>(props: {
  options: { value: T; label: string; color?: string }[];
  selected: T[];
  onPress: (value: T) => void;
  tone?: Tone;
}) {
  const main = tones[props.tone ?? 'violet'].main;
  return (
    <View style={styles.chips}>
      {props.options.map(({ value, label, color = main }) => {
        const active = props.selected.includes(value);
        return (
          <Touch
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            aria-pressed={active}
            onPress={() => props.onPress(value)}
            style={[styles.chip, active && { backgroundColor: color, borderColor: color }]}
          >
            <Txt size={14} weight="medium" color={active ? '#FFFFFF' : colors.ink}>
              {label}
            </Txt>
          </Touch>
        );
      })}
    </View>
  );
}

export function Banner(props: { text: string; kind: 'danger' | 'warning'; children?: ReactNode }) {
  const danger = props.kind === 'danger';
  return (
    <View
      accessibilityRole="alert"
      style={[styles.banner, { backgroundColor: danger ? colors.dangerSoft : colors.warningSoft }]}
    >
      <Txt style={styles.grow} color={danger ? colors.danger : colors.warning} weight="medium" size={14}>
        {props.text}
      </Txt>
      {props.children}
    </View>
  );
}

/** Sütun sayısını genişliğe ve en küçük kart boyuna göre belirleyen ızgara. */
export function Grid(props: { min: number; max?: number; gap?: number; children: ReactNode }) {
  const { min, max = Infinity, gap = 12 } = props;
  const [width, setWidth] = useState(0);
  const items = Children.toArray(props.children);
  const columns = Math.max(1, Math.min(max, Math.floor((width + gap) / (min + gap))));
  const size = width ? (width - gap * (columns - 1)) / columns : '100%';
  return (
    <View
      onLayout={(e) => setWidth(Math.floor(e.nativeEvent.layout.width))}
      style={[styles.grid, { gap }]}
    >
      {items.map((child, i) => (
        <View key={i} style={{ width: size }}>
          {child}
        </View>
      ))}
    </View>
  );
}

/** Başlığı, rengi ve ekleme butonu olan bölüm kartı. */
export function Panel(props: {
  section: Section;
  title: string;
  hint?: string;
  addLabel?: string;
  onAdd?: () => void;
  children: ReactNode;
}) {
  const { tone, icon } = sections[props.section];
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <IconTile icon={icon} color="#FFFFFF" background={tones[tone].main} size={40} />
        <View style={styles.grow}>
          <Heading size={17}>{props.title}</Heading>
          {!!props.hint && (
            <Txt size={13} color={colors.muted}>
              {props.hint}
            </Txt>
          )}
        </View>
        {props.onAdd && (
          <Button
            small
            kind="soft"
            tone={tone}
            icon={Plus}
            label="Ekle"
            accessibilityLabel={props.addLabel}
            onPress={props.onAdd}
          />
        )}
      </View>
      {props.children}
    </View>
  );
}

export function Empty(props: {
  section: Exclude<Section, 'today'>;
  title: string;
  text: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.empty}>
      <Illustration section={props.section} />
      <Heading size={16} style={styles.centerText}>
        {props.title}
      </Heading>
      <Txt size={14} color={colors.muted} style={[styles.centerText, styles.emptyText]}>
        {props.text}
      </Txt>
      {props.action && props.onPress && (
        <Button
          icon={Plus}
          tone={sections[props.section].tone}
          label={props.action}
          onPress={props.onPress}
        />
      )}
    </View>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  const { data, error, refresh } = useAssistant();
  const { compact } = useLayout();
  const [refreshing, setRefreshing] = useState(false);
  const reload = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { padding: compact ? 16 : 28 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
      >
        {!!error && (
          <Banner kind="danger" text={error}>
            <Button small tone="danger" icon={RotateCcw} label="Tekrar dene" busy={refreshing} onPress={reload} />
          </Banner>
        )}
        {data
          ? children
          : !error && <ActivityIndicator size="large" color={tones.violet.main} style={styles.loading} />}
      </ScrollView>
    </SafeAreaView>
  );
}

export function GradientCard({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <LinearGradient
      colors={tones[tone].gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={[styles.bubble, styles.bubbleTop]} />
      <View style={[styles.bubble, styles.bubbleBottom]} />
      {children}
    </LinearGradient>
  );
}

/** Alt sayfaların renkli başlığı ve ana ekleme butonu. */
export function PageHeader(props: {
  section: Exclude<Section, 'today'>;
  text: string;
  addLabel: string;
  onAdd: () => void;
}) {
  const { title, tone, icon } = sections[props.section];
  return (
    <GradientCard tone={tone}>
      <View style={styles.pageHeader}>
        <IconTile icon={icon} color="#FFFFFF" background="rgba(255,255,255,0.2)" size={56} />
        <View style={styles.pageTitle}>
          <Heading size={26} weight="bold" color="#FFFFFF">
            {title}
          </Heading>
          <Txt color="#FFFFFF" size={14}>
            {props.text}
          </Txt>
        </View>
        <Button kind="white" tone={tone} icon={Plus} label={props.addLabel} onPress={props.onAdd} />
      </View>
    </GradientCard>
  );
}

export const CloseButton = ({ onPress }: { onPress: () => void }) => (
  <IconButton icon={X} label="Kapat" background={colors.background} onPress={onPress} />
);

const styles = StyleSheet.create({
  grow: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  centerText: { textAlign: 'center' },
  button: {
    minHeight: 48,
    borderRadius: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: { minHeight: 36, borderRadius: 12, paddingHorizontal: 12, gap: 5 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  field: { gap: 6 },
  input: {
    minHeight: 50,
    borderWidth: 1.5,
    borderColor: '#C9CAE0',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  multiline: { minHeight: 84, paddingVertical: 12, textAlignVertical: 'top' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  banner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    padding: 16,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch' },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
    gap: 14,
    boxShadow: shadow.card,
  },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  empty: { alignItems: 'center', paddingVertical: 8, gap: 6 },
  emptyText: { maxWidth: 320, marginBottom: 8 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: 20, width: '100%', maxWidth: 1240, alignSelf: 'center' },
  loading: { marginTop: 80 },
  hero: { borderRadius: 28, padding: 22, overflow: 'hidden' },
  bubble: {
    position: 'absolute',
    borderRadius: 200,
    backgroundColor: 'rgba(255,255,255,0.08)',
    pointerEvents: 'none',
  },
  bubbleTop: { width: 240, height: 240, top: -120, right: -50 },
  bubbleBottom: { width: 170, height: 170, bottom: -110, left: '32%' },
  pageHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  pageTitle: { flexGrow: 1, flexShrink: 1, flexBasis: 200 },
});
