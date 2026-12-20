import { Trash2 } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { colors, shadow, useLayout, type Tone } from './theme';
import { Banner, Button, CloseButton, Heading } from './ui';

/** Telefonda alttan açılan, geniş ekranda ortalanan pencere. */
export function Sheet(props: { title: string; onClose: () => void; children: ReactNode }) {
  const { compact } = useLayout();
  return (
    <Modal transparent animationType={compact ? 'slide' : 'fade'} onRequestClose={props.onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.backdrop, { justifyContent: compact ? 'flex-end' : 'center' }]}
      >
        <SafeAreaView
          edges={compact ? ['top', 'bottom'] : []}
          style={[styles.sheet, !compact && styles.dialog]}
        >
          <View style={styles.header}>
            <Heading size={21} weight="bold" style={styles.grow}>
              {props.title}
            </Heading>
            <CloseButton onPress={props.onClose} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
            {props.children}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function FormSheet(props: {
  title: string;
  tone: Tone;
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
    <Sheet title={props.title} onClose={props.onClose}>
      {!!error && <Banner kind="danger" text={error} />}
      {props.children}
      <Button tone={props.tone} label="Kaydet" busy={busy} onPress={() => submit(props.onSave)} />
      {props.onDelete && (
        <Button
          tone="danger"
          kind="ghost"
          icon={Trash2}
          label="Sil"
          disabled={busy}
          onPress={() => confirmDelete(() => submit(props.onDelete!))}
        />
      )}
    </Sheet>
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
  grow: { flex: 1 },
  backdrop: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(29,27,56,0.5)' },
  sheet: {
    maxHeight: '92%',
    width: '100%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  dialog: { maxWidth: 520, borderRadius: 28, paddingHorizontal: 26, boxShadow: shadow.raised },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  body: { gap: 16, paddingTop: 14, paddingBottom: 24 },
});
