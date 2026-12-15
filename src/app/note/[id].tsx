import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { ColorDots, IconButton } from '@/components/Controls';
import { NixText } from '@/components/NixText';
import { Screen } from '@/components/Screen';
import { useKeyboardScroll } from '@/components/use-keyboard-scroll';
import { useNotes } from '@/store/notes';
import { Fonts, ItemColors } from '@/theme/palette';
import { useHaptic, useNixTheme } from '@/theme/use-nix-theme';

const EMOJIS = ['✦', '🌙', '💭', '📌', '💡', '🎯', '🌱', '❤️', '🎵', '📚'];

export default function NoteEditor() {
  const t = useNixTheme();
  const vibrate = useHaptic();
  const keyboardScroll = useKeyboardScroll();
  const { id } = useLocalSearchParams<{ id: string }>();
  const note = useNotes((s) => s.items.find((n) => n.id === id));
  const widgetNoteId = useNotes((s) => s.widgetNoteId);
  const update = useNotes((s) => s.update);
  const remove = useNotes((s) => s.remove);
  const setWidgetNote = useNotes((s) => s.setWidgetNote);
  const latest = useRef(note);
  useEffect(() => {
    latest.current = note;
  });

  // Nota nova deixada em branco é descartada ao sair.
  useEffect(
    () => () => {
      const n = latest.current;
      if (n && !n.title.trim() && !n.body.trim()) remove(n.id);
    },
    [remove],
  );

  if (!note) {
    return (
      <Screen>
        <NixText variant="soft">Nota não encontrada.</NixText>
      </Screen>
    );
  }

  const inWidget = widgetNoteId === note.id;

  const onDelete = () =>
    Alert.alert('Apagar nota?', note.title || 'Sem título', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => {
          router.back();
          remove(note.id);
        },
      },
    ]);

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <Animated.View entering={FadeIn} style={styles.top}>
          <IconButton icon="chevron-back" label="Voltar" onPress={() => router.back()} />
          <View style={styles.actions}>
            <IconButton
              icon={note.pinned ? 'pin' : 'pin-outline'}
              label={note.pinned ? 'Desafixar' : 'Fixar'}
              color={note.pinned ? note.color : undefined}
              onPress={() => {
                vibrate();
                update(note.id, { pinned: !note.pinned });
              }}
            />
            <IconButton
              icon={inWidget ? 'phone-portrait' : 'phone-portrait-outline'}
              label={inWidget ? 'Tirar do widget' : 'Mostrar no widget'}
              color={inWidget ? note.color : undefined}
              onPress={() => {
                vibrate('success');
                setWidgetNote(inWidget ? null : note.id);
              }}
            />
            <IconButton icon="trash-outline" label="Apagar" color={t.danger} onPress={onDelete} />
          </View>
        </Animated.View>

        <ScrollView {...keyboardScroll} contentContainerStyle={{ paddingBottom: 80, gap: 16 }} keyboardShouldPersistTaps="handled">
          <Animated.View entering={FadeInDown.delay(60)}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {EMOJIS.map((e) => (
                <NixText
                  key={e}
                  onPress={() => update(note.id, { emoji: e })}
                  style={[styles.emoji, note.emoji === e && { backgroundColor: `${note.color}33`, borderColor: note.color }]}>
                  {e}
                </NixText>
              ))}
            </ScrollView>
          </Animated.View>

          <TextInput
            value={note.title}
            onChangeText={(v) => update(note.id, { title: v })}
            placeholder="Título"
            placeholderTextColor={t.textFaint}
            multiline
            style={[styles.title, { color: t.text }]}
          />
          <View style={[styles.rule, { backgroundColor: note.color, shadowColor: note.color }]} />
          <TextInput
            value={note.body}
            onChangeText={(v) => update(note.id, { body: v })}
            placeholder="Escreva livremente…"
            placeholderTextColor={t.textFaint}
            multiline
            autoFocus={!note.title && !note.body}
            style={[styles.body, { color: t.text }]}
          />
          <View style={{ marginTop: 12, gap: 8 }}>
            <NixText variant="label">Cor</NixText>
            <ColorDots colors={ItemColors} value={note.color} onChange={(c) => update(note.id, { color: c })} />
          </View>
          {inWidget ? (
            <NixText variant="caption">Esta nota aparece no widget do nix na tela inicial.</NixText>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  emoji: { fontSize: 20, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'transparent', overflow: 'hidden' },
  title: { fontFamily: Fonts.display, fontSize: 32, lineHeight: 38 },
  rule: { width: 48, height: 3, borderRadius: 2, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  body: { fontFamily: Fonts.body, fontSize: 17, lineHeight: 27, minHeight: 240, textAlignVertical: 'top' },
});
