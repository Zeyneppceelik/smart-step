import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { ApiError, api } from '../data/api';
import { Logo } from '../presentation/Logo';
import { Reveal } from '../presentation/motion';
import { colors, radius, shadow, tones } from '../presentation/theme';
import { Alert, Button, Field, Txt } from '../presentation/ui';
import { fx } from '../presentation/web';

export default function SignIn() {
  const { signIn } = useAssistant();
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const mail = email.trim();
    if (isNew && !name.trim()) return setError('Adını yaz.');
    if (!mail.includes('@')) return setError('Geçerli bir e-posta adresi yaz.');
    if (isNew && password.length < 8) return setError('Şifre en az 8 karakter olmalı.');
    setError('');
    setBusy(true);
    try {
      await signIn(() =>
        isNew
          ? api.register({
              email: mail,
              password,
              name: name.trim(),
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            })
          : api.login(mail, password),
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Giriş yapılamadı. Tekrar dene.');
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Bulanık lekeler yalnızca web'de; telefonda düz daire olarak kalırdı. */}
        {Platform.OS === 'web' && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
            <View {...fx('float')} style={[styles.blob, styles.blobA]} />
            <View {...fx('float', 2)} style={[styles.blob, styles.blobB]} />
            <View {...fx('float', 3)} style={[styles.blob, styles.blobC]} />
          </View>
        )}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Reveal>
            <Logo />
          </Reveal>
          <Reveal delay={80} style={styles.form}>
            <View style={styles.intro}>
              <Txt accessibilityRole="header" weight="display" size={32} color={colors.onHero}>
                {isNew ? 'Hesap oluştur' : 'Giriş yap'}
              </Txt>
              <Txt size={14} color={colors.muted}>
                Görevlerin, eşyaların, rutinlerin ve ürünlerin tek yerde.
              </Txt>
            </View>
            {!!error && <Alert text={error} />}
            {isNew && (
              <Field
                label="Adın"
                value={name}
                onChangeText={setName}
                autoComplete="name"
                maxLength={80}
              />
            )}
            <Field
              label="E-posta"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
            />
            <Field
              label={isNew ? 'Şifre (en az 8 karakter)' : 'Şifre'}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={isNew ? 'new-password' : 'current-password'}
              maxLength={128}
              onSubmitEditing={submit}
            />
            <Button label={isNew ? 'Hesap oluştur' : 'Giriş yap'} busy={busy} onPress={submit} />
            <Button
              kind="quiet"
              label={isNew ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}
              disabled={busy}
              onPress={() => {
                setIsNew(!isNew);
                setError('');
              }}
            />
          </Reveal>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 20, padding: 16 },
  form: {
    width: '100%',
    maxWidth: 420,
    gap: 16,
    padding: 32,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.panel,
    backgroundColor: colors.surface,
    boxShadow: shadow.lifted,
  },
  intro: { gap: 4, marginBottom: 4 },
  blob: { position: 'absolute', borderRadius: 999, filter: 'blur(48px)' },
  blobA: { top: '8%', right: '12%', width: 240, height: 240, backgroundColor: tones.mint.bg, opacity: 0.7 },
  blobB: { top: '45%', left: '8%', width: 200, height: 200, backgroundColor: tones.blush.bg, opacity: 0.55 },
  blobC: { bottom: '6%', right: '24%', width: 220, height: 220, backgroundColor: tones.peach.bg, opacity: 0.5 },
});
