import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAssistant } from '../application/AssistantProvider';
import { ApiError, api } from '../data/api';
import { sections, type Section } from '../presentation/icons';
import { Brand } from '../presentation/TabBar';
import { colors, shadow, tones, useLayout } from '../presentation/theme';
import { Banner, Button, Field, Heading, IconTile, Txt } from '../presentation/ui';

const FEATURES: [Section, string][] = [
  ['tasks', 'Görevlerin zamanında aklına gelsin'],
  ['items', 'Evden eksiksiz çık'],
  ['routines', 'Alışkanlıkların düzene girsin'],
  ['products', 'Hiçbir ürün çöpe gitmesin'],
];

export default function SignIn() {
  const { signIn } = useAssistant();
  const { sidebar: wide } = useLayout();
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
    <LinearGradient
      colors={tones.violet.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.screen}
    >
      <SafeAreaView style={styles.screen}>
        <KeyboardAvoidingView
          style={styles.screen}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={[styles.content, wide && styles.wide]}
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.intro, wide && styles.introWide]}>
              <Brand light />
              <Heading size={wide ? 40 : 25} weight="bold" color="#FFFFFF">
                Sen yaşa, hatırlamayı bana bırak.
              </Heading>
              {wide &&
                FEATURES.map(([section, text]) => (
                  <View key={section} style={styles.feature}>
                    <IconTile
                      icon={sections[section].icon}
                      color={tones[sections[section].tone].main}
                      background="#FFFFFF"
                    />
                    <Txt size={17} weight="medium" color="#FFFFFF">
                      {text}
                    </Txt>
                  </View>
                ))}
            </View>
            <View style={styles.card}>
              <Heading size={22} weight="bold">
                {isNew ? 'Hesabını oluştur' : 'Tekrar hoş geldin'}
              </Heading>
              {!!error && <Banner kind="danger" text={error} />}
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
                kind="ghost"
                label={isNew ? 'Zaten hesabım var' : 'Yeni hesap oluştur'}
                disabled={busy}
                onPress={() => {
                  setIsNew(!isNew);
                  setError('');
                }}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 24, padding: 20 },
  wide: { flexDirection: 'row', gap: 80, padding: 40 },
  intro: { gap: 16, width: '100%', maxWidth: 440 },
  introWide: { gap: 22, flexShrink: 1 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  card: {
    width: '100%',
    maxWidth: 440,
    flexShrink: 1,
    gap: 16,
    padding: 24,
    borderRadius: 28,
    backgroundColor: colors.surface,
    boxShadow: shadow.raised,
  },
});
