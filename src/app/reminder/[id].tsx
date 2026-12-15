import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Chip, ColorDots, IconButton, PrimaryButton } from '@/components/Controls';
import { GlassCard } from '@/components/GlassCard';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { NotifPreview } from '@/components/reminder/NotifPreview';
import { useReminderDraft } from '@/components/reminder/use-reminder-draft';
import { WhenPicker } from '@/components/reminder/WhenPicker';
import { Screen } from '@/components/Screen';
import { useKeyboardScroll } from '@/components/use-keyboard-scroll';
import { IntensityLabels, RepeatLabels, type Intensity, type RepeatKind } from '@/lib/reminder-model';
import { useReminders } from '@/store/reminders';
import { Tones } from '@/store/settings';
import { Fonts, ItemColors } from '@/theme/palette';
import { useHaptic, useNixTheme } from '@/theme/use-nix-theme';

const INTERVALS = [15, 30, 60, 120, 180, 240];

export default function ReminderEditor() {
  const t = useNixTheme();
  const vibrate = useHaptic();
  const keyboardScroll = useKeyboardScroll();
  const { id, q } = useLocalSearchParams<{ id: string; q?: string }>();
  const { draft, patch, busy, error, isNew, runParse, polish, testNotification, commit } = useReminderDraft(id, q);
  const remove = useReminders((s) => s.remove);
  const [ask, setAsk] = useState(q ?? '');

  const onSave = async () => {
    if (await commit()) {
      vibrate('success');
      router.back();
    }
  };

  const onDelete = () =>
    Alert.alert('Apagar lembrete?', draft.title, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: async () => {
          await remove(id);
          router.back();
        },
      },
    ]);

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={styles.top}>
          <IconButton icon="close" label="Fechar" onPress={() => router.back()} />
          <NixText variant="heading">{isNew ? 'Novo lembrete' : 'Editar lembrete'}</NixText>
          {isNew ? <View style={{ width: 42 }} /> : <IconButton icon="trash-outline" label="Apagar" color={t.danger} onPress={onDelete} />}
        </View>

        <ScrollView {...keyboardScroll} contentContainerStyle={{ paddingBottom: 60, gap: 22 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInDown.duration(500)}>
            <GlassCard tint={t.accent.main} glow style={{ gap: 10 }}>
              <View style={styles.row}>
                <Ionicons name="sparkles" size={18} color={t.accent.main} />
                <NixText variant="heading">Diga do seu jeito</NixText>
              </View>
              <TextInput
                value={ask}
                onChangeText={setAsk}
                placeholder="ex.: beber água a cada 2h • dentista sexta às 15h"
                placeholderTextColor={t.textFaint}
                multiline
                style={[styles.askInput, { color: t.text, borderColor: t.border }]}
              />
              <PressableScale onPress={() => runParse(ask)} style={[styles.askBtn, { backgroundColor: t.accent.soft }]}>
                {busy === 'parse' ? (
                  <ActivityIndicator color={t.accent.main} />
                ) : (
                  <NixText style={{ fontFamily: Fonts.bodyBold, color: t.accent.main }}>✨ Montar com IA</NixText>
                )}
              </PressableScale>
            </GlassCard>
          </Animated.View>

          {error ? (
            <Animated.View entering={FadeIn}>
              <NixText variant="soft" style={{ color: t.danger }}>
                {error}
              </NixText>
            </Animated.View>
          ) : null}

          <Field label="Lembrete">
            <View style={styles.row}>
              <TextInput
                value={draft.emoji}
                onChangeText={(v) => patch({ emoji: [...v].slice(-1).join('') || '🌙' })}
                style={[styles.emoji, { borderColor: draft.color }]}
              />
              <TextInput
                value={draft.title}
                onChangeText={(v) => patch({ title: v })}
                placeholder="Título"
                placeholderTextColor={t.textFaint}
                style={[styles.title, { color: t.text }]}
              />
            </View>
          </Field>

          <Field label="Quando">
            <WhenPicker value={new Date(draft.date)} onChange={(d) => patch({ date: d.toISOString() })} />
          </Field>

          <Field label="Repetir">
            <View style={styles.wrap}>
              {(Object.keys(RepeatLabels) as RepeatKind[]).map((k) => (
                <Chip key={k} label={RepeatLabels[k]} selected={draft.repeat === k} onPress={() => patch({ repeat: k })} />
              ))}
            </View>
            {draft.repeat === 'interval' ? (
              <View style={[styles.wrap, { marginTop: 10 }]}>
                {INTERVALS.map((m) => (
                  <Chip key={m} label={m < 60 ? `${m} min` : `${m / 60}h`} selected={draft.intervalMinutes === m} onPress={() => patch({ intervalMinutes: m })} color={t.accent.gradient[1]} />
                ))}
              </View>
            ) : null}
          </Field>

          <Field label="Intensidade">
            <View style={styles.wrap}>
              {(Object.keys(IntensityLabels) as Intensity[]).map((k) => (
                <Chip key={k} label={IntensityLabels[k]} selected={draft.intensity === k} onPress={() => patch({ intensity: k })} color={k === 'urgente' ? t.danger : undefined} />
              ))}
            </View>
          </Field>

          <Field label="Tom da IA">
            <View style={styles.wrap}>
              {Tones.map((tone) => (
                <Chip key={tone.key} label={`${tone.emoji} ${tone.label}`} selected={draft.tone === tone.key} onPress={() => patch({ tone: tone.key })} />
              ))}
            </View>
          </Field>

          <Field label="Cor">
            <ColorDots colors={ItemColors} value={draft.color} onChange={(c) => patch({ color: c })} />
          </Field>

          <Field label="Notificação">
            <NotifPreview
              emoji={draft.emoji}
              color={draft.color}
              title={draft.notifTitle}
              body={draft.notifBody}
              onTitle={(v) => patch({ notifTitle: v })}
              onBody={(v) => patch({ notifBody: v })}
              onPolish={polish}
              onTest={testNotification}
              polishing={busy === 'polish'}
            />
          </Field>

          {/* Repete o erro junto ao botão: quem toca em "Salvar" está no fim da tela e não vê o topo. */}
          {error ? (
            <Animated.View entering={FadeIn}>
              <NixText variant="soft" style={{ color: t.danger, textAlign: 'center' }}>
                {error}
              </NixText>
            </Animated.View>
          ) : null}

          <PrimaryButton label={busy === 'save' ? 'Salvando…' : 'Salvar lembrete'} icon="checkmark" onPress={onSave} disabled={busy !== null} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <NixText variant="label">{label}</NixText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  askInput: { fontFamily: Fonts.body, fontSize: 15, minHeight: 56, borderWidth: 1, borderRadius: 14, padding: 12, textAlignVertical: 'top' },
  askBtn: { borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  emoji: { width: 54, height: 54, borderRadius: 27, borderWidth: 1.5, textAlign: 'center', fontSize: 24 },
  title: { flex: 1, fontFamily: Fonts.display, fontSize: 24 },
});
