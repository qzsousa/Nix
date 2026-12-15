import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition } from 'react-native-reanimated';

import { Fab } from '@/components/Controls';
import { EmptyState } from '@/components/EmptyState';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { useNotes, type Note } from '@/store/notes';
import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

export default function NotesTab() {
  const t = useNixTheme();
  const items = useNotes((s) => s.items);
  const widgetNoteId = useNotes((s) => s.widgetNoteId);
  const create = useNotes((s) => s.create);
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const visible = q ? items.filter((n) => `${n.title} ${n.body}`.toLowerCase().includes(q)) : items;
  const widgetId = widgetNoteId ?? items[0]?.id;
  const columns: Note[][] = [[], []];
  visible.forEach((n, i) => columns[i % 2].push(n));

  const newNote = () => {
    const note = create(t.accent.main);
    router.push({ pathname: '/note/[id]', params: { id: note.id } });
  };

  return (
    <Screen>
      <Header label="Notas" title="Pensamentos soltos" />
      <View style={[styles.search, { backgroundColor: t.surface, borderColor: t.border }]}>
        <Ionicons name="search" size={18} color={t.textFaint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar nas notas"
          placeholderTextColor={t.textFaint}
          style={[styles.searchInput, { color: t.text }]}
        />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
        {visible.length === 0 ? (
          <EmptyState face={q ? 'surpreso' : 'neutro'} title={q ? 'Nada encontrado' : 'Nenhuma nota ainda'} hint="Toque em + para escrever. Fixe uma nota no widget da tela inicial." />
        ) : (
          <View style={styles.grid}>
            {columns.map((col, c) => (
              <View key={c} style={styles.col}>
                {col.map((n, i) => (
                  <Animated.View key={n.id} entering={FadeInDown.delay((i * 2 + c) * 45).springify()} layout={LinearTransition.springify()}>
                    <NoteCard note={n} inWidget={n.id === widgetId} />
                  </Animated.View>
                ))}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <Fab onPress={newNote} icon="create-outline" />
    </Screen>
  );
}

function NoteCard({ note, inWidget }: { note: Note; inWidget: boolean }) {
  const t = useNixTheme();
  return (
    <PressableScale onPress={() => router.push({ pathname: '/note/[id]', params: { id: note.id } })}>
      <GlassCard tint={note.color} style={{ gap: 8 }}>
        <View style={styles.cardHead}>
          <NixText style={{ fontSize: 18 }}>{note.emoji}</NixText>
          <View style={styles.badges}>
            {note.pinned ? <Ionicons name="pin" size={14} color={note.color} /> : null}
            {inWidget ? <Ionicons name="phone-portrait-outline" size={14} color={t.textSoft} /> : null}
          </View>
        </View>
        <NixText style={{ fontFamily: Fonts.display, fontSize: 18, color: t.text }} numberOfLines={2}>
          {note.title || 'Sem título'}
        </NixText>
        {note.body ? (
          <NixText variant="soft" numberOfLines={8} style={{ fontSize: 13.5 }}>
            {note.body}
          </NixText>
        ) : null}
        <NixText variant="caption">
          {new Date(note.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
        </NixText>
      </GlassCard>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, marginBottom: 16 },
  searchInput: { flex: 1, fontFamily: Fonts.body, fontSize: 15, paddingVertical: 12 },
  grid: { flexDirection: 'row', gap: 12 },
  col: { flex: 1, gap: 12 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badges: { flexDirection: 'row', gap: 6 },
});
