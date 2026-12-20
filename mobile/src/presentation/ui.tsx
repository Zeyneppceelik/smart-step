import { Check, Plus, type LucideIcon } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { Pop, Reveal, useSmooth, webTransition } from './motion';
import { colors, fonts, radius, useLayout } from './theme';

export function Txt(
  props: TextProps & { size?: number; weight?: keyof typeof fonts; color?: string },
) {
  const { size = 15, weight = 'regular', color = colors.ink, style, ...rest } = props;
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts[weight], fontSize: size, lineHeight: Math.round(size * 1.4), color },
        style,
      ]}
    />
  );
}

/** Tüm arayüzde aynı çizgi kalınlığı. */
export const Icon = (props: { as: LucideIcon; size?: number; color?: string }) => {
  const { as: Glyph, size = 18, color = colors.muted } = props;
  return <Glyph size={size} color={color} strokeWidth={1.5} />;
};

export const Heading = (props: Parameters<typeof Txt>[0]) => (
  <Txt accessibilityRole="header" weight="semibold" size={15} {...props} />
);

/** Üzerine gelince ve basınca zemini hafifçe koyulaşan dokunma alanı. */
export function Press(
  props: Omit<PressableProps, 'style' | 'children'> & {
    style?: StyleProp<ViewStyle>;
    activeColor?: string;
    /** Basılıyken hafifçe küçülür; butonlarda kullanılır. */
    sink?: boolean;
    children: ReactNode;
  },
) {
  const { style, activeColor = colors.hover, sink = false, children, ...rest } = props;
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      {...rest}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={({ pressed }) => [
        webTransition,
        style,
        (hovered || pressed) && !rest.disabled && { backgroundColor: activeColor },
        sink && pressed && !rest.disabled && styles.sunk,
      ]}
    >
      {children}
    </Pressable>
  );
}

export function Button(props: {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  kind?: 'primary' | 'outline' | 'quiet' | 'danger';
  small?: boolean;
  busy?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { label, icon, kind = 'primary', small = false, busy = false } = props;
  const color = {
    primary: '#FFFFFF',
    outline: colors.ink,
    quiet: colors.muted,
    danger: colors.danger,
  }[kind];
  const disabled = busy || props.disabled;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      disabled={disabled}
      hitSlop={small ? 6 : 0}
      sink
      onPress={props.onPress}
      activeColor={
        { primary: '#1D4FD0', outline: colors.hover, quiet: colors.hover, danger: colors.dangerSoft }[kind]
      }
      style={[
        styles.button,
        small && styles.buttonSmall,
        kind === 'primary' && { backgroundColor: colors.primary },
        kind === 'outline' && styles.buttonOutline,
        disabled && { opacity: 0.55 },
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        icon && <Icon as={icon} size={16} color={color} />
      )}
      <Txt weight="medium" size={small ? 13 : 14} color={color}>
        {label}
      </Txt>
    </Press>
  );
}

export function IconButton(props: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={4}
      sink
      onPress={props.onPress}
      style={styles.iconButton}
    >
      <Icon as={props.icon} color={props.color} />
    </Press>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Txt weight="medium" size={13}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.control}
        {...input}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          webTransition,
          styles.input,
          input.multiline && styles.multiline,
          focused && styles.inputFocused,
          !!error && { borderColor: colors.danger },
        ]}
      />
      {!!error && <FieldError text={error} />}
    </View>
  );
}

export const FieldError = ({ text }: { text: string }) => (
  <Txt size={13} color={colors.danger}>
    {text}
  </Txt>
);

export function Choices<T extends string | number>(props: {
  label: string;
  options: { value: T; label: string }[];
  selected: T[];
  onPress: (value: T) => void;
  error?: string;
}) {
  return (
    <View style={styles.field}>
      <Txt weight="medium" size={13}>
        {props.label}
      </Txt>
      <View style={styles.choices}>
        {props.options.map(({ value, label }) => {
          const active = props.selected.includes(value);
          return (
            <Press
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              aria-pressed={active}
              onPress={() => props.onPress(value)}
              activeColor={active ? colors.primarySoft : colors.hover}
              style={[styles.choice, active && styles.choiceActive]}
            >
              <Txt size={14} weight={active ? 'medium' : 'regular'} color={active ? colors.primary : colors.ink}>
                {label}
              </Txt>
            </Press>
          );
        })}
      </View>
      {!!props.error && <FieldError text={props.error} />}
    </View>
  );
}

export function Alert({ text, children }: { text: string; children?: ReactNode }) {
  return (
    <View accessibilityRole="alert" style={styles.alert}>
      <Txt size={14} color={colors.danger} style={styles.grow}>
        {text}
      </Txt>
      {children}
    </View>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const percent = Math.round(value * 100);
  const width = useSmooth(percent).interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.track}
    >
      <Animated.View style={[styles.fill, { width }]} />
    </View>
  );
}

/** Başlıklı liste bölümü. Altındaki satırlar ince çizgilerle ayrılır. */
export function Panel(props: {
  title: string;
  icon?: LucideIcon;
  note?: ReactNode;
  add?: { label: string; onPress: () => void };
  /** Satırlarında onay kutusu yoksa false: ekleme satırı adlarla hizalı kalır. */
  checks?: boolean;
  children: ReactNode;
}) {
  const { checks = true } = props;
  const plus = <Icon as={Plus} color={colors.primary} />;
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        {props.icon && <Icon as={props.icon} size={16} />}
        <Heading size={14} style={styles.grow}>
          {props.title}
        </Heading>
        {typeof props.note === 'string' ? (
          <Txt size={13} color={colors.muted}>
            {props.note}
          </Txt>
        ) : (
          props.note
        )}
      </View>
      {props.children}
      {props.add && (
        <Press
          accessibilityRole="button"
          accessibilityLabel={props.add.label}
          onPress={props.add.onPress}
          style={styles.addRow}
        >
          <View style={styles.when}>{!checks && plus}</View>
          <View style={checks ? styles.checkArea : styles.noCheck}>{checks && plus}</View>
          <Txt size={14} color={colors.muted} style={styles.addText}>
            {props.add.label}
          </Txt>
        </Press>
      )}
    </View>
  );
}

/**
 * Ajanda satırı. Sol sütun her bölümde "ne zaman" sorusunu yanıtlar;
 * böylece görev saati, çıkış saati ve kalan gün aynı hizada okunur.
 */
export function Row(props: {
  when: string;
  whenDetail?: string;
  whenColor?: string;
  title: string;
  tag?: string;
  detail?: string;
  detailColor?: string;
  done?: boolean;
  /** Verilmezse onay kutusu çizilmez. */
  onToggle?: () => void;
  onEdit?: () => void;
  trailing?: ReactNode;
}) {
  const { done = false, whenColor = colors.muted } = props;
  return (
    <Reveal offset={4} ms={200} style={styles.row}>
      <View style={styles.when}>
        <Txt size={13} weight="medium" color={done ? colors.muted : whenColor} numberOfLines={1}>
          {props.when}
        </Txt>
        {!!props.whenDetail && (
          <Txt size={12} color={colors.muted}>
            {props.whenDetail}
          </Txt>
        )}
      </View>
      {props.onToggle ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={props.title}
          accessibilityState={{ checked: done }}
          aria-checked={done}
          onPress={props.onToggle}
          style={styles.checkArea}
        >
          <Pop on={done}>
            <View style={[webTransition, styles.check, done && styles.checkDone]}>
              {done && <Icon as={Check} size={14} color="#FFFFFF" />}
            </View>
          </Pop>
        </Pressable>
      ) : (
        <View style={styles.noCheck} />
      )}
      <Press
        accessibilityRole={props.onEdit ? 'button' : undefined}
        accessibilityHint={props.onEdit ? 'Düzenle' : undefined}
        disabled={!props.onEdit}
        onPress={props.onEdit}
        style={styles.rowBody}
      >
        <View style={styles.titleLine}>
          <Txt size={14} color={done ? colors.muted : colors.ink} style={[styles.title, done && styles.struck]}>
            {props.title}
          </Txt>
          {!!props.tag && (
            <View style={styles.tag}>
              <Txt size={12} color={colors.muted}>
                {props.tag}
              </Txt>
            </View>
          )}
        </View>
        {!!props.detail && (
          <Txt size={13} color={props.detailColor ?? colors.muted} numberOfLines={2}>
            {props.detail}
          </Txt>
        )}
      </Press>
      {props.trailing}
    </Reveal>
  );
}

/** Boş bölüm: tek satır soluk metin ve küçük bir eylem. */
export function Empty(props: { text: string; action: string; onPress: () => void }) {
  return (
    <View style={styles.empty}>
      <Txt size={14} color={colors.muted} style={styles.grow}>
        {props.text}
      </Txt>
      <Button small kind="outline" icon={Plus} label={props.action} onPress={props.onPress} />
    </View>
  );
}

export function Screen(props: {
  children: ReactNode;
  wide?: boolean;
  /** İçerik kendi giriş sırasını yönetiyorsa sayfa bütün olarak kaymaz. */
  staged?: boolean;
}) {
  const { children, wide = false, staged = false } = props;
  const { data, error, refresh } = useAssistant();
  const { compact } = useLayout();
  const [refreshing, setRefreshing] = useState(false);
  const reload = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };
  return (
    <ScrollView
        style={styles.screen}
        contentContainerStyle={[
          styles.content,
          { maxWidth: wide ? 1320 : 860 },
          compact ? styles.contentCompact : styles.contentWide,
        ]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
      >
        {!!error && (
          <Alert text={error}>
            <Button small kind="outline" label="Tekrar dene" busy={refreshing} onPress={reload} />
          </Alert>
        )}
        {data
          ? staged
            ? children
            : <Reveal style={styles.stack}>{children}</Reveal>
          : !error && <ActivityIndicator color={colors.primary} style={styles.loading} />}
      </ScrollView>
  );
}

export function PageHeader(props: {
  title: string;
  text: string;
  add: { label: string; onPress: () => void };
}) {
  return (
    <View style={styles.pageHeader}>
      <View style={styles.grow}>
        <Heading size={21}>{props.title}</Heading>
        <Txt size={14} color={colors.muted}>{props.text}</Txt>
      </View>
      <Button icon={Plus} label={props.add.label} onPress={props.add.onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  button: {
    minHeight: 40,
    borderRadius: radius.control,
    paddingHorizontal: 14,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSmall: { minHeight: 32, paddingHorizontal: 10 },
  buttonOutline: { borderWidth: 1, borderColor: '#CBD5E1', backgroundColor: colors.surface },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  field: { gap: 5 },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#B6C2D2',
    borderRadius: radius.control,
    paddingHorizontal: 11,
    fontFamily: fonts.regular,
    fontSize: 16, // daha küçüğünde iOS Safari sayfayı yakınlaştırır
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputFocused: { borderColor: colors.primary },
  multiline: { minHeight: 72, paddingVertical: 10, textAlignVertical: 'top' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  choice: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  choiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  alert: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    borderRadius: radius.control,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.dangerSoft,
  },
  track: { width: 64, height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: colors.primary },
  panel: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.panel,
    overflow: 'hidden',
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 42,
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingLeft: 16,
    paddingRight: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  when: { width: 52 },
  checkArea: { width: 36, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  noCheck: { width: 4 },
  check: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  rowBody: {
    flex: 1,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 5,
    marginRight: 6,
    borderRadius: radius.control,
  },
  titleLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  title: { flexShrink: 1 },
  tag: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 4,
    paddingHorizontal: 6,
    backgroundColor: colors.background,
  },
  struck: { textDecorationLine: 'line-through' },
  sunk: { transform: [{ scale: 0.97 }] },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingLeft: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  addText: { paddingHorizontal: 6 },
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: 14, width: '100%', alignSelf: 'center' },
  stack: { gap: 14 },
  contentCompact: { paddingHorizontal: 12, paddingVertical: 16 },
  contentWide: { paddingHorizontal: 28, paddingVertical: 22 },
  loading: { marginTop: 80 },
  pageHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 4 },
});
