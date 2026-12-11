import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { IconButton } from '@/components/Controls';
import { GlassCard } from '@/components/GlassCard';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { ReminderRow } from '@/components/ReminderRow';
import { Screen } from '@/components/Screen';
import { isActive } from '@/lib/reminder-model';
import { useBoards } from '@/store/boards';
import { useNotes } from '@/store/notes';
import { useReminders } from '@/store/reminders';
import { useSettings } from '@/store/settings';
import { useHydrated } from '@/store/use-hydrated';
import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

const HOME_STORES = [useReminders, useNotes, useBoards];

function greeting(h: number): string {
  if (h < 5) return 'Boa madrugada';
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

export default function Today() {
  const t = useNixTheme();
  const name = useSettings((s) => s.name);
  const reminders = useReminders((s) => s.items);
  const toggleDone = useReminders((s) => s.toggleDone);
  const notes = useNotes((s) => s.items);
  const boards = useBoards((s) => s.boards);
  const [ask, setAsk] = useState('');
  // Só monta as seções com os dados já carregados: ver use-hydrated.
  const hydrated = useHydrated(HOME_STORES);

  const now = new Date();
  const upcoming = reminders
    .filter((r) => isActive(r, now))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const submitAsk = () => {
    const q = ask.trim();
    setAsk('');
    router.push({ pathname: '/reminder/[id]', params: { id: 'new', q } });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(600)} style={styles.top}>
          <View style={styles.brand}>
            <NixText style={{ color: t.accent.main, fontSize: 18 }}>❦</NixText>
            <NixText style={{ fontFamily: Fonts.display, fontSize: 22, color: t.text }}>nix</NixText>
          </View>
          <IconButton icon="options-outline" label="Ajustes" onPress={() => router.push('/settings')} />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(700)}>
          <NixText variant="hero">
            {greeting(now.getHours())}
            {name ? `,\n${name}` : ''}
          </NixText>
          <NixText style={{ fontFamily: Fonts.displayItalic, fontSize: 17, color: t.textSoft, marginTop: 6 }}>
            {now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </NixText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).duration(700)}>
          <GlassCard style={styles.ask} tint={t.accent.main} glow>
            <Ionicons name="sparkles" size={20} color={t.accent.main} />
            <TextInput
              value={ask}
              onChangeText={setAsk}
              onSubmitEditing={submitAsk}
              placeholder="Me lembra de… (a IA entende)"
              placeholderTextColor={t.textFaint}
              returnKeyType="send"
              style={[styles.askInput, { color: t.text }]}
            />
            <PressableScale onPress={submitAsk} accessibilityLabel="Criar lembrete com IA">
              <Ionicons name="arrow-up-circle" size={32} color={t.accent.main} />
            </PressableScale>
          </GlassCard>
        </Animated.View>

        {hydrated ? (
          <>
            <Section title="Próximos lembretes" delay={240} onMore={() => router.push('/reminders')}>
              {upcoming.length === 0 ? (
                <NixText variant="soft">Nada à espreita. Uma noite tranquila. 🕯️</NixText>
              ) : (
                upcoming.map((r) => (
                  <ReminderRow
                    key={r.id}
                    reminder={r}
                    onPress={() => router.push({ pathname: '/reminder/[id]', params: { id: r.id } })}
                    onToggle={() => toggleDone(r.id)}
                  />
                ))
              )}
            </Section>

            <Section title="Notas recentes" delay={320} onMore={() => router.push('/notes')}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {notes.slice(0, 6).map((n) => (
                  <PressableScale key={n.id} onPress={() => router.push({ pathname: '/note/[id]', params: { id: n.id } })}>
                    <GlassCard style={styles.miniNote} tint={n.color}>
                      <NixText variant="heading" numberOfLines={2}>
                        {n.emoji} {n.title || 'Sem título'}
                      </NixText>
                      <NixText variant="caption" numberOfLines={3} style={{ marginTop: 6 }}>
                        {n.body}
                      </NixText>
                    </GlassCard>
                  </PressableScale>
                ))}
                {notes.length === 0 ? <NixText variant="soft">Suas notas aparecem aqui.</NixText> : null}
              </ScrollView>
            </Section>

            <Section title="Quadros dos sonhos" delay={400} onMore={() => router.push('/boards')}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                {boards.slice(0, 6).map((b) => (
                  <PressableScale key={b.id} onPress={() => router.push({ pathname: '/board/[id]', params: { id: b.id } })}>
                    <GlassCard style={styles.miniBoard} tint={b.color} glow>
                      <NixText style={{ fontSize: 30 }}>{b.emoji}</NixText>
                      <NixText variant="heading" numberOfLines={1} style={{ marginTop: 10 }}>
                        {b.title}
                      </NixText>
                      <NixText variant="caption">{b.items.length} itens</NixText>
                    </GlassCard>
                  </PressableScale>
                ))}
                {boards.length === 0 ? <NixText variant="soft">Crie um quadro infinito para seus sonhos.</NixText> : null}
              </ScrollView>
            </Section>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

function Section({ title, delay, onMore, children }: { title: string; delay: number; onMore: () => void; children: React.ReactNode }) {
  const t = useNixTheme();
  return (
    <Animated.View entering={FadeInDown.delay(delay).duration(700)} style={{ marginTop: 28, gap: 10 }}>
      <View style={styles.sectionHead}>
        <NixText variant="label">{title}</NixText>
        <PressableScale onPress={onMore} hitSlop={8}>
          <NixText variant="caption" style={{ color: t.accent.main }}>
            ver tudo
          </NixText>
        </PressableScale>
      </View>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24, paddingVertical: 8 },
  askInput: { flex: 1, fontFamily: Fonts.body, fontSize: 15, paddingVertical: 10 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  miniNote: { width: 170, height: 130 },
  miniBoard: { width: 150, height: 140, justifyContent: 'flex-end' },
});
