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
import { colors, fonts, radius, shadow, tones, useLayout, type Tone } from './theme';
import { fx, lift, tile, type Fx, type Lift } from './web';

export function Txt(
  props: TextProps & { size?: number; weight?: keyof typeof fonts; color?: string },
) {
  const { size = 15, weight = 'regular', color = colors.ink, style, ...rest } = props;
  const display = weight === 'display';
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: fonts[weight],
          fontSize: size,
          lineHeight: Math.round(size * (display ? 1.15 : 1.45)),
          letterSpacing: display ? -0.25 : 0,
          color,
        },
        style,
      ]}
    />
  );
}

/** Tüm arayüzde aynı çizgi kalınlığı. */
export const Icon = (props: { as: LucideIcon; size?: number; color?: string }) => {
  const { as: Glyph, size = 18, color = colors.muted } = props;
  return <Glyph size={size} color={color} strokeWidth={1.75} />;
};

export const Heading = (props: Parameters<typeof Txt>[0]) => (
  <Txt accessibilityRole="header" weight="semibold" size={16} {...props} />
);

/** Bölüm rengini taşıyan kare ikon kutusu; üzerine gelince hafifçe döner. */
export function Tile(props: {
  icon: LucideIcon;
  tone: Tone;
  size?: number;
  fx?: Fx;
  delay?: 1 | 2 | 3;
  still?: boolean;
  /** Seçili menü öğesinde olduğu gibi zemin kendi tonundaysa beyaz kutu. */
  plain?: boolean;
}) {
  const { size = 40, tone } = props;
  return (
    <View
      {...tile(props.still)}
      style={[
        styles.tile,
        { width: size, height: size, borderRadius: size > 34 ? radius.row : 10, backgroundColor: props.plain ? colors.surface : tones[tone].bg },
      ]}
    >
      <View {...fx(props.fx, props.delay)}>
        <Icon as={props.icon} size={Math.round(size * 0.5)} color={tones[tone].fg} />
      </View>
    </View>
  );
}

/** Yuvarlak, pastel zeminli küçük etiket. */
export function Badge(props: { text: string; tone?: Tone; mono?: boolean; color?: { bg: string; fg: string } }) {
  const { bg, fg } = props.color ?? tones[props.tone ?? 'mint'];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Txt size={12} weight={props.mono ? 'mono' : 'semibold'} color={fg} numberOfLines={1}>
        {props.text}
      </Txt>
    </View>
  );
}

/** Üzerine gelince ve basınca zemini hafifçe koyulaşan dokunma alanı. */
export function Press(
  props: Omit<PressableProps, 'style' | 'children'> & {
    style?: StyleProp<ViewStyle>;
    activeColor?: string;
    /** Basılıyken hafifçe küçülür; butonlarda kullanılır. */
    sink?: boolean;
    /** Web'de üzerine gelince yükselme biçimi. */
    lift?: Lift;
    children: ReactNode;
  },
) {
  const { style, activeColor = colors.hover, sink = false, lift: liftKind, children, ...rest } = props;
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      {...rest}
      {...lift(liftKind)}
      onHoverIn={(e) => {
        setHovered(true);
        rest.onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        setHovered(false);
        rest.onHoverOut?.(e);
      }}
      style={({ pressed }) => [
        !liftKind && webTransition,
        style,
        (hovered || pressed) && !rest.disabled && { backgroundColor: activeColor },
        sink && !liftKind && pressed && !rest.disabled && styles.sunk,
      ]}
    >
      {children}
    </Pressable>
  );
}

type ButtonKind = 'primary' | 'secondary' | 'outline' | 'quiet' | 'danger';

const BUTTON: Record<ButtonKind, { bg?: string; fg: string; active: string }> = {
  primary: { bg: colors.primary, fg: '#FFFFFF', active: colors.primaryHover },
  secondary: { bg: colors.secondary, fg: colors.onSecondary, active: '#A6D3C3' },
  outline: { bg: colors.surface, fg: colors.ink, active: colors.tint },
  quiet: { fg: colors.muted, active: colors.tint },
  danger: { fg: colors.danger, active: colors.dangerSoft },
};

export function Button(props: {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  kind?: ButtonKind;
  small?: boolean;
  busy?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { label, icon, kind = 'primary', small = false, busy = false } = props;
  const look = BUTTON[kind];
  const disabled = busy || props.disabled;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      disabled={disabled}
      hitSlop={small ? 6 : 0}
      lift={disabled || kind === 'quiet' || kind === 'danger' ? undefined : 'button'}
      sink
      onPress={props.onPress}
      activeColor={look.active}
      style={[
        styles.button,
        small && styles.buttonSmall,
        look.bg ? { backgroundColor: look.bg } : null,
        kind === 'outline' && styles.buttonOutline,
        disabled && { opacity: 0.55 },
      ]}
    >
      {busy ? (
        <ActivityIndicator size="small" color={look.fg} />
      ) : (
        icon && <Icon as={icon} size={small ? 16 : 18} color={look.fg} />
      )}
      <Txt weight="semibold" size={small ? 13 : 14} color={look.fg}>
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
  /** Kenarlıklı yuvarlak buton (üst bölüm eylemleri). */
  round?: boolean;
  fx?: Fx;
  children?: ReactNode;
}) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={4}
      sink
      lift={props.round ? 'button' : undefined}
      onPress={props.onPress}
      activeColor={props.round ? colors.tint : colors.hover}
      style={[styles.iconButton, props.round && styles.iconButtonRound]}
    >
      <View {...fx(props.fx)}>
        <Icon as={props.icon} size={props.round ? 20 : 18} color={props.color} />
      </View>
      {props.children}
    </Press>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Txt weight="semibold" size={13}>
        {label}
      </Txt>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.faint}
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
      <Txt weight="semibold" size={13}>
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
              sink
              onPress={() => props.onPress(value)}
              activeColor={active ? colors.primarySoft : colors.tint}
              style={[styles.choice, active && styles.choiceActive]}
            >
              <Txt
                size={14}
                weight={active ? 'semibold' : 'regular'}
                color={active ? colors.onPrimarySoft : colors.ink}
              >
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

/**
 * Bölüm kartı: renkli ikon kutusu, başlık, sağda sayaç rozeti;
 * altta kısa açıklama ve ekleme butonu.
 */
export function Panel(props: {
  title: string;
  icon?: LucideIcon;
  tone?: Tone;
  fx?: Fx;
  badge?: ReactNode;
  footer?: string;
  add?: { label: string; onPress: () => void; kind?: ButtonKind };
  /** Satırlar iki sütuna yayılır (eşya listesi). */
  grid?: boolean;
  children: ReactNode;
}) {
  const { compact } = useLayout();
  const { tone = 'mint' } = props;
  return (
    <View {...lift('panel')} style={[styles.panel, compact && styles.panelCompact]}>
      <View style={styles.panelHeader}>
        {props.icon && <Tile icon={props.icon} tone={tone} fx={props.fx} still />}
        <Heading style={styles.grow}>{props.title}</Heading>
        {typeof props.badge === 'string' ? (
          <Badge text={props.badge} tone={tone} mono={/^[\d\s/]+$/.test(props.badge)} />
        ) : (
          props.badge
        )}
      </View>
      <View style={[styles.rows, props.grid && !compact && styles.rowsGrid]}>{props.children}</View>
      {(!!props.footer || !!props.add) && (
        <View style={styles.panelFooter}>
          <Txt size={13} color={colors.muted} style={styles.grow}>
            {props.footer}
          </Txt>
          {props.add && (
            <Button
              small={compact}
              icon={Plus}
              kind={props.add.kind ?? 'primary'}
              label={props.add.label}
              onPress={props.add.onPress}
            />
          )}
        </View>
      )}
    </View>
  );
}

/** Kart içindeki satır: onay kutusu, başlık, etiket; sağda saat veya eylemler. */
export function Row(props: {
  title: string;
  /** Sağdaki saat ya da tarih. */
  when?: string;
  whenColor?: string;
  tag?: string;
  detail?: string;
  detailColor?: string;
  leading?: ReactNode;
  done?: boolean;
  /** Verilmezse onay kutusu çizilmez. */
  onToggle?: () => void;
  onEdit?: () => void;
  trailing?: ReactNode;
  /** Izgarada yarım genişlik. */
  half?: boolean;
}) {
  const { done = false } = props;
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal offset={4} ms={260} style={[styles.rowWrap, props.half && styles.rowHalf]}>
      <View style={[webTransition, styles.row, hovered && { backgroundColor: colors.hover }]}>
        {props.onToggle ? (
          <Pressable
            accessibilityRole="checkbox"
            accessibilityLabel={props.title}
            accessibilityState={{ checked: done }}
            aria-checked={done}
            hitSlop={8}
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
          props.leading
        )}
        <Press
          accessibilityRole={props.onEdit ? 'button' : undefined}
          accessibilityHint={props.onEdit ? 'Düzenle' : undefined}
          disabled={!props.onEdit}
          onPress={props.onEdit}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          activeColor="transparent"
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
        {!!props.when && (
          <Txt size={12} weight="mono" color={props.whenColor ?? colors.muted}>
            {props.when}
          </Txt>
        )}
      </View>
    </Reveal>
  );
}

/** Boş bölüm: tek satır soluk metin. Ekleme butonu kartın altında durur. */
export function Empty({ text }: { text: string }) {
  return (
    <View style={styles.empty}>
      <Txt size={14} color={colors.faint}>
        {text}
      </Txt>
    </View>
  );
}

export function Screen(props: {
  children: ReactNode;
  /** İçerik kendi giriş sırasını yönetiyorsa sayfa bütün olarak kaymaz. */
  staged?: boolean;
}) {
  const { children, staged = false } = props;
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
      contentContainerStyle={[styles.content, compact ? styles.contentCompact : styles.contentWide]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
    >
      {!!error && (
        <Alert text={error}>
          <Button small kind="outline" label="Tekrar dene" busy={refreshing} onPress={reload} />
        </Alert>
      )}
      {data ? (
        staged ? (
          children
        ) : (
          <Reveal style={styles.stack}>{children}</Reveal>
        )
      ) : (
        !error && <ActivityIndicator color={colors.primary} style={styles.loading} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  badge: {
    flexShrink: 0,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  button: {
    minHeight: 42,
    borderRadius: radius.row,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  buttonSmall: { minHeight: 34, paddingHorizontal: 12 },
  buttonOutline: { borderWidth: 1, borderColor: colors.line },
  sunk: { transform: [{ scale: 0.97 }] },
  iconButton: {
    flexDirection: 'row',
    gap: 4,
    minWidth: 36,
    height: 36,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonRound: {
    minWidth: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  field: { gap: 6 },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.row,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 16, // daha küçüğünde iOS Safari sayfayı yakınlaştırır
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputFocused: { borderColor: colors.primary },
  multiline: { minHeight: 76, paddingVertical: 10, textAlignVertical: 'top' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  choiceActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  alert: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    borderRadius: radius.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.dangerSoft,
  },
  track: { width: 64, height: 6, borderRadius: 3, backgroundColor: colors.hover, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.primary },
  panel: {
    flexGrow: 1,
    gap: 16,
    padding: 24,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.panel,
    boxShadow: shadow.soft,
  },
  panelCompact: { padding: 16, borderRadius: 20 },
  panelHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rows: { gap: 8, flexGrow: 1 },
  rowsGrid: { flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start' },
  panelFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rowWrap: { width: '100%' },
  rowHalf: { width: 'auto', flexGrow: 1, flexBasis: '45%' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: radius.row,
    backgroundColor: colors.tint,
  },
  checkArea: { alignItems: 'center', justifyContent: 'center' },
  check: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.control,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  rowBody: { flex: 1, gap: 1, minHeight: 28, justifyContent: 'center' },
  titleLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 2 },
  title: { flexShrink: 1 },
  tag: {
    borderRadius: 999,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  struck: { textDecorationLine: 'line-through' },
  empty: {
    width: '100%',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.row,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.line,
  },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: 24, width: '100%', maxWidth: 1088, alignSelf: 'center' },
  contentCompact: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 32, gap: 16 },
  contentWide: { paddingHorizontal: 32, paddingTop: 32, paddingBottom: 96 },
  stack: { gap: 24 },
  loading: { marginTop: 80 },
});
