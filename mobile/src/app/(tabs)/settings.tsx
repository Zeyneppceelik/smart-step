import { Bell, Sparkles, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { useAssistant } from '../../application/AssistantProvider';
import { api } from '../../data/api';
import type { User } from '../../domain/types';
import { SampleButton, isEmptyAccount } from '../../presentation/samples';
import { colors } from '../../presentation/theme';
import { Hero } from '../../presentation/Hero';
import { Button, Field, Panel, Screen, Txt } from '../../presentation/ui';

export default function Settings() {
  const { data, notificationsOff } = useAssistant();
  const notifications =
    Platform.OS === 'web'
      ? 'Bildirimler telefon uygulamasında çalışır.'
      : notificationsOff
        ? 'Kapalı. Telefon ayarlarından Smart Step bildirimlerine izin ver.'
        : 'Açık.';
  return (
    <Screen>
      <Hero title="Ayarlar" text="Profilin, saat dilimin ve bildirimlerin." />
      {data && <ProfilePanel key={data.user.id} user={data.user} />}
      <Panel title="Bildirimler" icon={Bell} tone="sky" fx="swing">
        <View style={styles.body}>
          <Txt size={14} color={colors.muted}>
            {notifications}
          </Txt>
        </View>
      </Panel>
      {data && isEmptyAccount(data) && (
        <Panel title="Örnek kayıtlar" icon={Sparkles} tone="peach">
          <View style={styles.body}>
            <Txt size={14} color={colors.muted}>
              Uygulamayı tanımak için düzenleyip silebileceğin birkaç kayıt ekler.
            </Txt>
            <SampleButton />
          </View>
        </Panel>
      )}
    </Screen>
  );
}

function ProfilePanel({ user }: { user: User }) {
  const { run } = useAssistant();
  const [name, setName] = useState(user.name);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const unchanged = name.trim() === user.name;

  const save = async (timezone: string) => {
    setBusy(true);
    setSaved(await run(() => api.saveProfile({ name: name.trim() || user.name, timezone })));
    setBusy(false);
  };
  return (
    <Panel title="Profil" icon={UserRound} tone="blush" badge={saved && unchanged ? 'Kaydedildi' : undefined}>
      <View style={styles.body}>
        <Field label="Ad" value={name} onChangeText={setName} maxLength={80} autoComplete="name" />
        <View>
          <Txt size={13} weight="semibold">
            E-posta
          </Txt>
          <Txt size={14} color={colors.muted}>
            {user.email}
          </Txt>
        </View>
        <View>
          <Txt size={13} weight="semibold">
            Saat dilimi
          </Txt>
          <Txt size={14} color={colors.muted}>
            {user.timezone}
          </Txt>
        </View>
        <View style={styles.actions}>
          <Button
            label="Kaydet"
            busy={busy}
            disabled={unchanged || !name.trim()}
            onPress={() => save(user.timezone)}
          />
          {!!device && device !== user.timezone && (
            <Button
              kind="outline"
              label={`Saat dilimini ${device} yap`}
              disabled={busy}
              onPress={() => save(device)}
            />
          )}
        </View>
      </View>
    </Panel>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, alignItems: 'stretch' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
