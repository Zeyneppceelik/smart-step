import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { ApiError, api } from '../data/api';
import { colors } from '../presentation/theme';
import { Banner, Button, Field } from '../presentation/ui';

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
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>
            Smart Step
          </Text>
          <Text style={styles.intro}>
            Görevlerini, yanına alacaklarını ve son kullanma tarihlerini senin yerine hatırlar.
          </Text>
          {!!error && <Banner tone="danger" text={error} />}
          {isNew && (
            <Field label="Adın" value={name} onChangeText={setName} autoComplete="name" maxLength={80} />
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
            tone="plain"
            label={isNew ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}
            disabled={busy}
            onPress={() => {
              setIsNew(!isNew);
              setError('');
            }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  title: { fontSize: 38, fontWeight: '800', color: colors.primary },
  intro: { fontSize: 17, lineHeight: 24, color: colors.muted, marginBottom: 8 },
});
