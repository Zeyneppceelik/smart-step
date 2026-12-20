import { useState } from 'react';
import { View } from 'react-native';

import { useAssistant, type Data } from '../application/AssistantProvider';
import { api } from '../data/api';
import { Button } from './ui';

export const isEmptyAccount = (data: Data) =>
  !data.tasks.length && !data.habits.length && !data.products.length;

/** Boş hesaba sunucuda gerçek, düzenlenebilir örnek kayıtlar ekler. */
export function SampleButton() {
  const { run } = useAssistant();
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    await run(api.addSamples);
    setBusy(false);
  };
  return (
    <View style={{ flexDirection: 'row' }}>
      <Button small kind="outline" label="Örnek kayıtları ekle" busy={busy} onPress={add} />
    </View>
  );
}
