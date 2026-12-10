import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { pickBoardImage } from '@/lib/board-image';
import { ItemDefaults, useBoards, type Board, type BoardItemKind } from '@/store/boards';
import { ItemColors } from '@/theme/palette';
import { useHaptic } from '@/theme/use-nix-theme';

import type { ItemAction } from './BoardOverlays';
import type { Camera } from './camera';

const EMOJIS = ['🌙', '✨', '🚀', '🏝️', '💫', '🎯', '❤️', '🌱', '🏆', '🎨'];
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)];

/** Ações sobre os itens de um board: criar, mover, editar, recolorir, apagar. */
export function useBoardActions(board: Board | undefined, viewW: number, viewH: number, getCamera: () => Camera) {
  const store = useBoards();
  const vibrate = useHaptic();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const boardId = board?.id ?? '';
  const selected = board?.items.find((i) => i.id === selectedId) ?? null;
  const editing = board?.items.find((i) => i.id === editingId) ?? null;

  const addAt = useCallback(
    async (kind: BoardItemKind, wx?: number, wy?: number) => {
      if (!board) return;
      const cam = getCamera();
      const def = ItemDefaults[kind];
      let { w, h } = def;
      let uri: string | undefined;
      if (kind === 'image') {
        const img = await pickBoardImage();
        if (!img) return;
        uri = img.uri;
        h = Math.round(w * img.ratio) + 44;
      }
      const cx = wx ?? (viewW / 2 - cam.x) / cam.scale;
      const cy = wy ?? (viewH / 2 - cam.y) / cam.scale;
      const item = store.addItem(boardId, {
        kind,
        x: Math.round(cx - w / 2),
        y: Math.round(cy - h / 2),
        w,
        h,
        rotation: kind === 'sticky' || kind === 'image' ? Math.round(Math.random() * 8 - 4) : 0,
        color: kind === 'sticky' ? pick(ItemColors.slice(0, 5)) : board.color,
        text: kind === 'emoji' ? pick(EMOJIS) : def.text,
        uri,
        done: false,
      });
      vibrate('medium');
      setSelectedId(item.id);
      if (kind !== 'emoji' && kind !== 'image') setEditingId(item.id);
    },
    [board, boardId, getCamera, store, viewW, viewH, vibrate],
  );

  const move = useCallback((id: string, x: number, y: number) => store.updateItem(boardId, id, { x, y }), [store, boardId]);

  const onDoubleTap = useCallback(
    (id: string) => {
      const item = board?.items.find((i) => i.id === id);
      if (!item) return;
      if (item.kind === 'goal') {
        vibrate(item.done ? 'light' : 'success');
        store.updateItem(boardId, id, { done: !item.done });
      } else {
        setEditingId(id);
      }
    },
    [board, boardId, store, vibrate],
  );

  const onAction = useCallback(
    (action: ItemAction) => {
      if (!selected) return;
      const id = selected.id;
      vibrate();
      switch (action) {
        case 'edit':
          setEditingId(id);
          break;
        case 'color': {
          const i = ItemColors.indexOf(selected.color as (typeof ItemColors)[number]);
          store.updateItem(boardId, id, { color: ItemColors[(i + 1) % ItemColors.length] });
          break;
        }
        case 'rotate': {
          const r = selected.rotation + 15;
          store.updateItem(boardId, id, { rotation: r > 180 ? r - 360 : r });
          break;
        }
        case 'bigger':
        case 'smaller': {
          const f = action === 'bigger' ? 1.15 : 1 / 1.15;
          const w = Math.max(60, Math.min(900, Math.round(selected.w * f)));
          const h = Math.max(40, Math.min(1100, Math.round(selected.h * f)));
          store.updateItem(boardId, id, { w, h, x: selected.x - (w - selected.w) / 2, y: selected.y - (h - selected.h) / 2 });
          break;
        }
        case 'front':
          store.bringToFront(boardId, id);
          break;
        case 'delete':
          Alert.alert('Apagar item?', undefined, [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Apagar',
              style: 'destructive',
              onPress: () => {
                setSelectedId(null);
                store.removeItem(boardId, id);
              },
            },
          ]);
          break;
      }
    },
    [selected, store, boardId, vibrate],
  );

  const saveText = useCallback(
    (text: string) => {
      if (editingId) store.updateItem(boardId, editingId, { text });
      setEditingId(null);
    },
    [editingId, store, boardId],
  );

  return { selected, selectedId, setSelectedId, editing, setEditingId, addAt, move, onDoubleTap, onAction, saveText };
}
