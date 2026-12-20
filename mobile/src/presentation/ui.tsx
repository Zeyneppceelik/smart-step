import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { colors } from './theme';

type Tone = 'primary' | 'plain' | 'danger';

export function Button(props: {
  label: string;
  onPress: () => void;
  tone?: Tone;
  busy?: boolean;
  disabled?: boolean;
}) {
  const { label, onPress, tone = 'primary', busy = false, disabled = false } = props;
  const text = { primary: '#FFFFFF', plain: colors.primary, danger: colors.danger }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        tone === 'primary' && { backgroundColor: colors.primary },
        (pressed || busy || disabled) && { opacity: 0.6 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={text} />
      ) : (
        <Text style={[styles.buttonText, { color: text }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...input}
        style={[styles.input, input.multiline && styles.multiline, !!error && styles.inputError]}
      />
      {!!error && <Text style={styles.fieldError}>{error}</Text>}
    </View>
  );
}

export function Chips<T extends string | number>(props: {
  options: { value: T; label: string }[];
  selected: T[];
  onPress: (value: T) => void;
}) {
  return (
    <View style={styles.chips}>
      {props.options.map(({ value, label }) => {
        const active = props.selected.includes(value);
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => props.onPress(value)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && { color: '#FFFFFF' }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Banner(props: { text: string; tone?: 'danger' | 'warning' | 'info'; children?: ReactNode }) {
  const [background, color] = {
    danger: [colors.dangerSoft, colors.danger],
    warning: [colors.warningSoft, colors.warning],
    info: [colors.primarySoft, colors.ink],
  }[props.tone ?? 'info'];
  return (
    <View accessibilityRole="alert" style={[styles.banner, { backgroundColor: background }]}>
      <Text style={[styles.bannerText, { color }]}>{props.text}</Text>
      {props.children}
    </View>
  );
}

export function Screen(props: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { data, error, refresh } = useAssistant();
  const [refreshing, setRefreshing] = useState(false);
  const reload = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />}
      >
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text accessibilityRole="header" style={styles.title}>
              {props.title}
            </Text>
            {!!props.subtitle && <Text style={styles.subtitle}>{props.subtitle}</Text>}
          </View>
          {props.action}
        </View>
        {!!error && (
          <Banner tone="danger" text={error}>
            <Button tone="plain" label="Tekrar dene" busy={refreshing} onPress={reload} />
          </Banner>
        )}
        {data ? props.children : !error && <ActivityIndicator color={colors.primary} />}
      </ScrollView>
    </SafeAreaView>
  );
}

export function IconButton(props: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      hitSlop={4}
      onPress={props.onPress}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.5 }]}
    >
      <Ionicons name={props.icon} size={24} color={props.color ?? colors.primary} />
    </Pressable>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

export function Row(props: {
  title: string;
  detail?: string;
  tone?: 'danger' | 'warning';
  done?: boolean;
  onToggle?: () => void;
  onPress?: () => void;
  trailing?: ReactNode;
}) {
  const detailColor = props.tone ? colors[props.tone] : colors.muted;
  return (
    <View style={styles.row}>
      {props.onToggle && (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={props.title}
          accessibilityState={{ checked: !!props.done }}
          aria-checked={!!props.done}
          onPress={props.onToggle}
          style={styles.iconButton}
        >
          <Ionicons
            name={props.done ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={props.done ? colors.primary : colors.muted}
          />
        </Pressable>
      )}
      <Pressable
        accessibilityRole={props.onPress ? 'button' : undefined}
        accessibilityHint={props.onPress ? 'Düzenlemek için dokun' : undefined}
        disabled={!props.onPress}
        onPress={props.onPress}
        style={styles.rowBody}
      >
        <Text style={[styles.rowTitle, props.done && styles.rowDone]}>{props.title}</Text>
        {!!props.detail && <Text style={[styles.detail, { color: detailColor }]}>{props.detail}</Text>}
      </Pressable>
      {props.trailing}
    </View>
  );
}

export const Empty = ({ text }: { text: string }) => <Text style={styles.empty}>{text}</Text>;

export function FormModal(props: {
  title: string;
  onClose: () => void;
  /** Kaydetme başarılıysa true döner ve pencere kapanır. */
  onSave: () => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
  children: ReactNode;
}) {
  const { error } = useAssistant();
  const [busy, setBusy] = useState(false);
  const submit = async (action: () => Promise<boolean>) => {
    setBusy(true);
    const ok = await action();
    setBusy(false);
    if (ok) props.onClose();
  };
  return (
    <Modal transparent animationType="slide" onRequestClose={props.onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}
      >
        <SafeAreaView edges={['top', 'bottom']} style={styles.sheet}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.sheetTitle, styles.flex]}>
              {props.title}
            </Text>
            <IconButton icon="close" label="Kapat" color={colors.muted} onPress={props.onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
            {!!error && <Banner tone="danger" text={error} />}
            {props.children}
            <Button label="Kaydet" busy={busy} onPress={() => submit(props.onSave)} />
            {props.onDelete && (
              <Button
                tone="danger"
                label="Sil"
                disabled={busy}
                onPress={() => confirmDelete(() => submit(props.onDelete!))}
              />
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function confirmDelete(onConfirm: () => void) {
  const question = 'Bu kayıt kalıcı olarak silinecek.';
  // Alert web'de çalışmaz.
  if (Platform.OS === 'web') {
    if (window.confirm(question)) onConfirm();
    return;
  }
  Alert.alert('Silinsin mi?', question, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: onConfirm },
  ]);
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 640, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontSize: 30, fontWeight: '700', color: colors.ink },
  subtitle: { fontSize: 16, color: colors.muted, marginTop: 2 },
  button: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  field: { gap: 6 },
  label: { fontSize: 15, fontWeight: '600', color: colors.ink },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  multiline: { minHeight: 88, paddingVertical: 12, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  fieldError: { color: colors.danger, fontSize: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 15, color: colors.ink },
  banner: { borderRadius: 12, padding: 14, gap: 4 },
  bannerText: { fontSize: 15, lineHeight: 21 },
  section: { gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: colors.ink },
  card: { backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingHorizontal: 8 },
  rowBody: { flex: 1, paddingVertical: 10, paddingHorizontal: 8 },
  rowTitle: { fontSize: 17, color: colors.ink },
  rowDone: { color: colors.muted, textDecorationLine: 'line-through' },
  detail: { fontSize: 14, marginTop: 2 },
  empty: { fontSize: 15, lineHeight: 21, color: colors.muted, padding: 16 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,35,31,0.45)' },
  sheet: {
    maxHeight: '92%',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  sheetTitle: { fontSize: 22, fontWeight: '700', color: colors.ink },
  form: { gap: 16, paddingVertical: 12 },
});
