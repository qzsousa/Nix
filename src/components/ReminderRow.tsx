import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { describeWhen, isActive, type Reminder } from '@/lib/reminder-model';
import { useNixTheme } from '@/theme/use-nix-theme';

import { GlassCard } from './GlassCard';
import { NixText } from './NixText';
import { PressableScale } from './PressableScale';

type Props = { reminder: Reminder; onPress: () => void; onToggle: () => void; onLongPress?: () => void };

/** Linha de lembrete: emoji em órbita colorida, quando toca e o check. */
export function ReminderRow({ reminder: r, onPress, onToggle, onLongPress }: Props) {
  const t = useNixTheme();
  const active = isActive(r);
  return (
    <PressableScale onPress={onPress} onLongPress={onLongPress} delayLongPress={450} scaleTo={0.98}>
      <GlassCard style={[styles.card, { opacity: active ? 1 : 0.5 }]} tint={active ? r.color : undefined}>
        <View style={[styles.orb, { backgroundColor: `${r.color}26`, borderColor: `${r.color}88`, shadowColor: r.color }]}>
          <NixText style={{ fontSize: 22 }}>{r.emoji}</NixText>
        </View>
        <View style={{ flex: 1 }}>
          <NixText variant="heading" numberOfLines={1} style={r.done ? styles.strike : null}>
            {r.title}
          </NixText>
          <View style={styles.meta}>
            <Ionicons name={r.repeat === 'none' ? 'time-outline' : 'repeat'} size={13} color={t.textSoft} />
            <NixText variant="soft" style={{ fontSize: 13 }}>
              {describeWhen(r)}
            </NixText>
          </View>
          {r.notifBody ? (
            <NixText variant="caption" numberOfLines={1} style={{ marginTop: 4, fontStyle: 'italic' }}>
              “{r.notifBody}”
            </NixText>
          ) : null}
        </View>
        <PressableScale onPress={onToggle} hitSlop={10} accessibilityLabel={r.done ? 'Reativar' : 'Concluir'}>
          <Ionicons
            name={r.done ? 'checkmark-circle' : 'ellipse-outline'}
            size={28}
            color={r.done ? t.success : t.textFaint}
          />
        </PressableScale>
      </GlassCard>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  orb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.7,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  strike: { textDecorationLine: 'line-through' },
});
