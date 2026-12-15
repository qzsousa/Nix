import { router } from 'expo-router';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, LinearTransition, ZoomIn } from 'react-native-reanimated';

import { Fab } from '@/components/Controls';
import { EmptyState } from '@/components/EmptyState';
import { GlassCard } from '@/components/GlassCard';
import { Header } from '@/components/Header';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { useBoards, type Board } from '@/store/boards';
import { ItemColors } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

const BOARD_EMOJIS = ['🥀', '🕯️', '🏝️', '🗝️', '📜', '🎨', '🏡', '🧭'];

export default function BoardsTab() {
  const t = useNixTheme();
  const boards = useBoards((s) => s.boards);
  const createBoard = useBoards((s) => s.createBoard);
  const removeBoard = useBoards((s) => s.removeBoard);

  const create = () => {
    const emoji = BOARD_EMOJIS[boards.length % BOARD_EMOJIS.length];
    const color = ItemColors[boards.length % 5];
    const b = createBoard(boards.length === 0 ? 'Meus sonhos' : 'Novo quadro', emoji, color);
    router.push({ pathname: '/board/[id]', params: { id: b.id } });
  };

  const confirmRemove = (b: Board) =>
    Alert.alert('Apagar quadro?', `“${b.title}” e seus ${b.items.length} itens.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => removeBoard(b.id) },
    ]);

  return (
    <Screen>
      <Header label="Quadro dos sonhos" title="Para onde você vai?" />
      <ScrollView contentContainerStyle={{ paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
        {boards.length === 0 ? (
          <EmptyState face="feliz" title="Seu primeiro quadro infinito" hint="Notas, metas, fotos e palavras numa tela sem margens. Toque em +." />
        ) : (
          <View style={styles.grid}>
            {boards.map((b, i) => (
              <Animated.View key={b.id} style={styles.cell} entering={FadeInDown.delay(i * 60).springify()} layout={LinearTransition.springify()}>
                <PressableScale
                  onPress={() => router.push({ pathname: '/board/[id]', params: { id: b.id } })}
                  onLongPress={() => confirmRemove(b)}
                  delayLongPress={450}>
                  <GlassCard tint={b.color} glow style={styles.card}>
                    <BoardThumb board={b} />
                    <View>
                      <NixText variant="heading" numberOfLines={1}>
                        {b.emoji} {b.title}
                      </NixText>
                      <NixText variant="caption">
                        {b.items.length} {b.items.length === 1 ? 'item' : 'itens'} ·{' '}
                        {new Date(b.updatedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                      </NixText>
                    </View>
                  </GlassCard>
                </PressableScale>
              </Animated.View>
            ))}
          </View>
        )}
        {boards.length > 0 ? (
          <NixText variant="caption" style={{ textAlign: 'center', marginTop: 20, color: t.textFaint }}>
            Toque e segure um quadro para apagar.
          </NixText>
        ) : null}
      </ScrollView>
      <Fab onPress={create} icon="add" />
    </Screen>
  );
}

/** Miniatura: mapa dos itens do board, normalizado para o cartão. */
function BoardThumb({ board }: { board: Board }) {
  const { inset, paper } = useNixTheme();
  const items = board.items.slice(0, 24);
  if (items.length === 0) {
    return (
      <View style={[styles.thumb, { backgroundColor: inset }]}>
        <NixText style={{ fontSize: 40, opacity: 0.8 }}>{board.emoji}</NixText>
      </View>
    );
  }
  const minX = Math.min(...items.map((i) => i.x));
  const minY = Math.min(...items.map((i) => i.y));
  const spanX = Math.max(1, Math.max(...items.map((i) => i.x + i.w)) - minX);
  const spanY = Math.max(1, Math.max(...items.map((i) => i.y + i.h)) - minY);
  return (
    <View style={[styles.thumb, { backgroundColor: inset }]}>
      {items.map((i, n) => (
        <Animated.View
          key={i.id}
          entering={ZoomIn.delay(n * 25)}
          style={{
            position: 'absolute',
            left: `${8 + ((i.x - minX) / spanX) * 78}%`,
            top: `${8 + ((i.y - minY) / spanY) * 70}%`,
            width: Math.max(8, (i.w / spanX) * 120),
            height: Math.max(8, (i.h / spanY) * 80),
          }}>
          <View
            style={{
              flex: 1,
              borderRadius: i.kind === 'emoji' ? 99 : 3,
              backgroundColor: i.kind === 'image' ? paper : i.color,
              opacity: 0.85,
              transform: [{ rotate: `${i.rotation}deg` }],
            }}
          />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  cell: { width: '47.5%' },
  card: { gap: 12, padding: 12 },
  thumb: { height: 110, borderRadius: 8, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
});
