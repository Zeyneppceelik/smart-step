import { LogOut } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useAssistant } from '../application/AssistantProvider';
import { clock, shortDay } from '../domain/dates';
import type { Reminder, User } from '../domain/types';
import { Sheet } from './Sheet';
import { colors, radius } from './theme';
import { Button, Row, Txt } from './ui';

const MAX_LISTED = 20;

export function RemindersSheet({ list, onClose }: { list: Reminder[]; onClose: () => void }) {
  return (
    <Sheet title="Yaklaşan hatırlatmalar" onClose={onClose}>
      {list.length ? (
        <View style={styles.list}>
          {list.slice(0, MAX_LISTED).map((r, i) => {
            const at = new Date(r.remind_at);
            return (
              <Row
                key={i}
                when={shortDay(at)}
                whenDetail={clock(at)}
                title={r.message}
                detail={r.title}
              />
            );
          })}
        </View>
      ) : (
        <Txt color={colors.muted}>Önümüzdeki 14 gün için planlanmış bir hatırlatma yok.</Txt>
      )}
    </Sheet>
  );
}

export function ProfileSheet({ user, onClose }: { user: User; onClose: () => void }) {
  const { signOut } = useAssistant();
  return (
    <Sheet title="Profil" onClose={onClose}>
      <View>
        <Txt weight="medium">{user.name}</Txt>
        <Txt size={14} color={colors.muted}>
          {user.email}
        </Txt>
      </View>
      <Button kind="outline" icon={LogOut} label="Çıkış yap" onPress={signOut} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  list: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.line,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
});
