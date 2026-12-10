import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { newId, persistStorage } from './storage';

export type BoardItemKind = 'sticky' | 'text' | 'image' | 'goal' | 'emoji';

export type BoardItem = {
  id: string;
  kind: BoardItemKind;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  color: string;
  text: string;
  /** URI local da imagem, para itens do tipo `image`. */
  uri?: string;
  done?: boolean;
  z: number;
};

export type Board = {
  id: string;
  title: string;
  emoji: string;
  color: string;
  items: BoardItem[];
  /** Última câmera usada, para reabrir o board no mesmo lugar. */
  camera: { x: number; y: number; scale: number };
  updatedAt: string;
};

export const ItemDefaults: Record<BoardItemKind, Pick<BoardItem, 'w' | 'h' | 'text'>> = {
  sticky: { w: 180, h: 180, text: 'Um sonho…' },
  text: { w: 260, h: 60, text: 'Escreva algo grande' },
  image: { w: 220, h: 260, text: '' },
  goal: { w: 230, h: 76, text: 'Uma meta' },
  emoji: { w: 110, h: 110, text: '🌙' },
};

type BoardsState = {
  boards: Board[];
  createBoard: (title: string, emoji: string, color: string) => Board;
  updateBoard: (id: string, patch: Partial<Omit<Board, 'id' | 'items'>>) => void;
  removeBoard: (id: string) => void;
  addItem: (boardId: string, item: Omit<BoardItem, 'id' | 'z'>) => BoardItem;
  updateItem: (boardId: string, itemId: string, patch: Partial<Omit<BoardItem, 'id'>>) => void;
  removeItem: (boardId: string, itemId: string) => void;
  bringToFront: (boardId: string, itemId: string) => void;
};

export const useBoards = create<BoardsState>()(
  persist(
    (set, get) => {
      const mutate = (boardId: string, fn: (b: Board) => Board) =>
        set((s) => ({
          boards: s.boards.map((b) =>
            b.id === boardId ? { ...fn(b), updatedAt: new Date().toISOString() } : b,
          ),
        }));
      const topZ = (b: Board) => b.items.reduce((m, i) => Math.max(m, i.z), 0);

      return {
        boards: [],

        createBoard(title, emoji, color) {
          const board: Board = {
            id: newId('board'),
            title,
            emoji,
            color,
            items: [],
            camera: { x: 0, y: 0, scale: 1 },
            updatedAt: new Date().toISOString(),
          };
          set((s) => ({ boards: [board, ...s.boards] }));
          return board;
        },

        updateBoard(id, patch) {
          mutate(id, (b) => ({ ...b, ...patch }));
        },

        removeBoard(id) {
          set((s) => ({ boards: s.boards.filter((b) => b.id !== id) }));
        },

        addItem(boardId, item) {
          const board = get().boards.find((b) => b.id === boardId);
          const created: BoardItem = { ...item, id: newId('item'), z: board ? topZ(board) + 1 : 1 };
          mutate(boardId, (b) => ({ ...b, items: [...b.items, created] }));
          return created;
        },

        updateItem(boardId, itemId, patch) {
          mutate(boardId, (b) => ({
            ...b,
            items: b.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)),
          }));
        },

        removeItem(boardId, itemId) {
          mutate(boardId, (b) => ({ ...b, items: b.items.filter((i) => i.id !== itemId) }));
        },

        bringToFront(boardId, itemId) {
          mutate(boardId, (b) => {
            const z = topZ(b) + 1;
            return { ...b, items: b.items.map((i) => (i.id === itemId ? { ...i, z } : i)) };
          });
        },
      };
    },
    { name: 'nix.boards', storage: persistStorage },
  ),
);
