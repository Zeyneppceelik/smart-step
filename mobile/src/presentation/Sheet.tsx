import { X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import {
  Alert as NativeAlert,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { Reveal, useAppear } from './motion';
import { colors, radius, shadow, useLayout } from './theme';
import { Alert, Button, IconButton, Txt } from './ui';

const AnimatedSafeArea = Animated.createAnimatedComponent(SafeAreaView);

/** Telefonda alttan açılan, geniş ekranda ortalanan pencere. */
export function Sheet(props: {
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { compact } = useLayout();
  // Telefonda sistemin kayma animasyonu yeterli; masaüstünde pencere hafifçe büyüyerek açılır.
  const appear = useAppear(0, 360);
  const enter = compact
    ? null
    : {
        opacity: appear,
        transform: [
          { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
          { scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
        ],
      };
  return (
    <Modal transparent animationType={compact ? 'slide' : 'fade'} onRequestClose={props.onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.backdrop, { justifyContent: compact ? 'flex-end' : 'center' }]}
      >
        <AnimatedSafeArea
          edges={compact ? ['top', 'bottom'] : []}
          style={[styles.sheet, compact ? styles.bottomSheet : styles.dialog, enter]}
        >
          <View style={styles.header}>
            <Txt accessibilityRole="header" weight="display" size={26} style={styles.grow}>
              {props.title}
            </Txt>
            <IconButton icon={X} label="Kapat" onPress={props.onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            {props.children}
          </ScrollView>
          {props.footer && <View style={styles.footer}>{props.footer}</View>}
        </AnimatedSafeArea>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Üst bölümden açılan pencere: geniş ekranda sağ üstte, telefonda alttan. */
export function Popover(props: { title: string; onClose: () => void; children: ReactNode }) {
  const { compact } = useLayout();
  const { height } = useWindowDimensions();
  if (compact) return <Sheet {...props} />;
  return (
    <Modal transparent animationType="none" onRequestClose={props.onClose}>
      <Pressable accessibilityLabel="Kapat" onPress={props.onClose} style={StyleSheet.absoluteFill} />
      <Reveal offset={-8} ms={320} style={[styles.popover, { maxHeight: height - 120 }]}>
        <Txt accessibilityRole="header" weight="display" size={22} style={styles.popoverTitle}>
          {props.title}
        </Txt>
        <ScrollView contentContainerStyle={styles.popoverBody}>{props.children}</ScrollView>
      </Reveal>
    </Modal>
  );
}

export function FormSheet(props: {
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
  const footer = (
    <>
      {props.onDelete && (
        <Button
          kind="danger"
          label="Sil"
          disabled={busy}
          onPress={() => confirmDelete(() => submit(props.onDelete!))}
        />
      )}
      <View style={styles.grow} />
      <Button kind="quiet" label="Vazgeç" disabled={busy} onPress={props.onClose} />
      <Button label="Kaydet" busy={busy} onPress={() => submit(props.onSave)} />
    </>
  );
  return (
    <Sheet title={props.title} onClose={props.onClose} footer={footer}>
      {!!error && <Alert text={error} />}
      {props.children}
    </Sheet>
  );
}

function confirmDelete(onConfirm: () => void) {
  const question = 'Bu kayıt kalıcı olarak silinecek.';
  // Yerel uyarı penceresi web'de çalışmaz.
  if (Platform.OS === 'web') {
    if (window.confirm(question)) onConfirm();
    return;
  }
  NativeAlert.alert('Silinsin mi?', question, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: onConfirm },
  ]);
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  backdrop: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(25, 28, 27, 0.32)' },
  sheet: { maxHeight: '90%', width: '100%', backgroundColor: colors.surface },
  bottomSheet: { borderTopLeftRadius: radius.panel, borderTopRightRadius: radius.panel },
  dialog: {
    maxWidth: 500,
    borderRadius: radius.panel,
    boxShadow: '0px 24px 48px -12px rgba(49, 99, 87, 0.28)',
  },
  popover: {
    position: 'absolute',
    top: 120,
    right: 32,
    width: 380,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    boxShadow: shadow.lifted,
    overflow: 'hidden',
  },
  popoverTitle: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 6 },
  popoverBody: { gap: 8, paddingHorizontal: 14, paddingBottom: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 24,
    paddingRight: 14,
    paddingTop: 18,
    paddingBottom: 6,
  },
  body: { gap: 18, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.tint,
  },
});
