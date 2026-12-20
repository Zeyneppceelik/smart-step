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
import { colors, radius, useLayout } from './theme';
import { Alert, Button, Heading, IconButton } from './ui';

const AnimatedSafeArea = Animated.createAnimatedComponent(SafeAreaView);

/** Telefonda alttan açılan, geniş ekranda ortalanan pencere. */
export function Sheet(props: {
  title: string;
  onClose: () => void;
  footer?: ReactNode;
  /** İçerik kenar boşluğunu kendisi veriyorsa. */
  flush?: boolean;
  children: ReactNode;
}) {
  const { compact } = useLayout();
  // Telefonda sistemin kayma animasyonu yeterli; masaüstünde pencere hafifçe büyüyerek açılır.
  const appear = useAppear(0, 200);
  const enter = compact
    ? null
    : {
        opacity: appear,
        transform: [
          { translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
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
            <Heading size={17} style={styles.grow}>
              {props.title}
            </Heading>
            <IconButton icon={X} label="Kapat" onPress={props.onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={!props.flush && styles.body}>
            {props.children}
          </ScrollView>
          {props.footer && <View style={styles.footer}>{props.footer}</View>}
        </AnimatedSafeArea>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Üst çubuktan açılan pencere: geniş ekranda sağ üstte, telefonda alttan. */
export function Popover(props: { title: string; onClose: () => void; children: ReactNode }) {
  const { compact } = useLayout();
  const { height } = useWindowDimensions();
  if (compact) return <Sheet {...props} flush />;
  return (
    <Modal transparent animationType="none" onRequestClose={props.onClose}>
      <Pressable accessibilityLabel="Kapat" onPress={props.onClose} style={StyleSheet.absoluteFill} />
      <Reveal offset={-4} ms={180} style={[styles.popover, { maxHeight: height - 80 }]}>
        <Heading size={14} style={styles.popoverTitle}>
          {props.title}
        </Heading>
        <ScrollView>{props.children}</ScrollView>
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
  backdrop: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.4)' },
  sheet: { maxHeight: '90%', width: '100%', backgroundColor: colors.surface },
  bottomSheet: { borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  dialog: {
    maxWidth: 480,
    borderRadius: 10,
    boxShadow: '0px 12px 40px rgba(15, 23, 42, 0.18)',
  },
  popover: {
    position: 'absolute',
    top: 54,
    right: 20,
    width: 360,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
    boxShadow: '0px 4px 16px rgba(15, 23, 42, 0.08)',
    overflow: 'hidden',
  },
  popoverTitle: { paddingHorizontal: 16, paddingVertical: 11 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    paddingRight: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },
  body: { gap: 16, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  footer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
