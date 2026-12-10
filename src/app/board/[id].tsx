import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BoardItemView } from '@/components/board/BoardItemView';
import { AddMenu, ItemToolbar, TextEditSheet } from '@/components/board/BoardOverlays';
import { cameraToFit, HALF, WORLD, type Camera } from '@/components/board/camera';
import { GridBackground } from '@/components/board/GridBackground';
import { useBoardActions } from '@/components/board/use-board-actions';
import { useBoardCamera } from '@/components/board/use-board-camera';
import { IconButton } from '@/components/Controls';
import { NixText } from '@/components/NixText';
import { Starfield } from '@/components/Starfield';
import { useBoards } from '@/store/boards';
import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

export default function BoardScreen() {
  const t = useNixTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();
  const board = useBoards((s) => s.boards.find((b) => b.id === id));
  const updateBoard = useBoards((s) => s.updateBoard);

  const initial = useMemo<Camera>(() => {
    const c = board?.camera;
    if (!c || (c.x === 0 && c.y === 0)) return cameraToFit(board?.items ?? [], width, height);
    return c;
    // A câmera inicial só é lida ao abrir o board.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [zoomLabel, setZoomLabel] = useState(Math.round(initial.scale * 100));

  const onCameraEnd = useCallback(
    (cam: Camera) => {
      setZoomLabel(Math.round(cam.scale * 100));
      updateBoard(id, { camera: cam });
    },
    [id, updateBoard],
  );

  const actionsRef = useRef<ReturnType<typeof useBoardActions> | null>(null);
  // Um toque num item também chega ao gesto do fundo; este carimbo evita que
  // o fundo desfaça a seleção (ou crie uma nota) logo depois do item agir.
  const lastItemTouch = useRef(0);
  const touchedItemRecently = () => Date.now() - lastItemTouch.current < 400;
  const onBackgroundTap = useCallback(() => {
    if (!touchedItemRecently()) actionsRef.current?.setSelectedId(null);
  }, []);
  const onBackgroundDoubleTap = useCallback((wx: number, wy: number) => {
    if (!touchedItemRecently()) actionsRef.current?.addAt('sticky', wx, wy);
  }, []);
  const onItemSelect = useCallback((id: string) => {
    lastItemTouch.current = Date.now();
    actionsRef.current?.setSelectedId(id);
  }, []);
  const onItemDoubleTap = useCallback((id: string) => {
    lastItemTouch.current = Date.now();
    actionsRef.current?.onDoubleTap(id);
  }, []);
  const { camX, camY, scale, gesture, animateTo } = useBoardCamera({
    initial,
    width,
    height,
    onCameraEnd,
    onBackgroundTap,
    onBackgroundDoubleTap,
  });
  const getCamera = useCallback(() => ({ x: camX.value, y: camY.value, scale: scale.value }), [camX, camY, scale]);
  const actions = useBoardActions(board, width, height, getCamera);
  useEffect(() => {
    actionsRef.current = actions;
  });
  const { setEditingId } = actions;
  const closeEditor = useCallback(() => setEditingId(null), [setEditingId]);

  const world = useAnimatedStyle(() => ({
    transform: [
      { translateX: camX.value - HALF * scale.value },
      { translateY: camY.value - HALF * scale.value },
      { scale: scale.value },
    ],
  }));

  if (!board) {
    return (
      <View style={[styles.root, { backgroundColor: t.bg, paddingTop: insets.top + 20, paddingHorizontal: 20 }]}>
        <NixText variant="soft">Quadro não encontrado.</NixText>
      </View>
    );
  }

  const items = [...board.items].sort((a, b) => a.z - b.z);

  return (
    <View style={[styles.root, { backgroundColor: t.bgDeep }]}>
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill}>
          {t.stars ? <Starfield count={30} color={t.text} /> : null}
          <GridBackground camX={camX} camY={camY} scale={scale} width={width} height={height} color={`${t.accent.main}40`} />
          <Animated.View style={[styles.world, world]}>
            {items.map((item) => (
              <BoardItemView
                key={item.id}
                item={item}
                selected={item.id === actions.selectedId}
                scale={scale}
                accent={t.accent.main}
                onSelect={onItemSelect}
                onMove={actions.move}
                onDoubleTap={onItemDoubleTap}
              />
            ))}
          </Animated.View>
        </View>
      </GestureDetector>

      <Animated.View entering={FadeIn.delay(150)} style={[styles.header, { top: insets.top + 8 }]} pointerEvents="box-none">
        <IconButton icon="chevron-back" label="Voltar" onPress={() => router.back()} />
        <View style={[styles.titlePill, { borderColor: t.border }]}>
          <NixText style={{ fontSize: 18 }}>{board.emoji}</NixText>
          <TextInput
            value={board.title}
            onChangeText={(v) => updateBoard(board.id, { title: v })}
            style={[styles.title, { color: t.text }]}
            placeholder="Nome do quadro"
            placeholderTextColor={t.textFaint}
          />
          <NixText variant="caption">{zoomLabel}%</NixText>
        </View>
        <IconButton icon="scan-outline" label="Enquadrar tudo" onPress={() => animateTo(cameraToFit(board.items, width, height))} />
      </Animated.View>

      {board.items.length === 0 ? (
        <Animated.View entering={FadeIn.delay(300)} style={styles.hint} pointerEvents="none">
          <NixText style={{ fontFamily: Fonts.displayItalic, fontSize: 22, color: t.textSoft, textAlign: 'center' }}>
            Um espaço infinito para sonhar.
          </NixText>
          <NixText variant="caption" style={{ textAlign: 'center', marginTop: 8 }}>
            Toque em + ou dê dois toques no vazio. Arraste para navegar, pinça para zoom.
          </NixText>
        </Animated.View>
      ) : null}

      {actions.selected ? (
        <ItemToolbar onAction={actions.onAction} bottom={insets.bottom + 14} />
      ) : (
        <AddMenu onAdd={(k) => actions.addAt(k)} bottom={insets.bottom + 20} />
      )}

      {actions.editing ? (
        <TextEditSheet
          key={actions.editing.id}
          value={actions.editing.text}
          title={actions.editing.kind === 'emoji' ? 'Emoji' : 'Texto'}
          onClose={closeEditor}
          onSave={actions.saveText}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  world: { position: 'absolute', left: 0, top: 0, width: WORLD, height: WORLD, transformOrigin: 'left top' },
  header: { position: 'absolute', left: 14, right: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  titlePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    backgroundColor: 'rgba(16,14,36,0.9)',
  },
  title: { flex: 1, fontFamily: Fonts.display, fontSize: 17 },
  hint: { position: 'absolute', left: 40, right: 40, top: '42%' },
});
