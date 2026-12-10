import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { syncNoteWidget } from '@/lib/widget-sync';

import { newId, persistStorage } from './storage';

export type Note = {
  id: string;
  title: string;
  body: string;
  color: string;
  emoji: string;
  pinned: boolean;
  updatedAt: string;
};

type NotesState = {
  items: Note[];
  /** Nota exibida no widget da tela inicial (ou a mais recente, se nula). */
  widgetNoteId: string | null;
  create: (color: string) => Note;
  update: (id: string, patch: Partial<Omit<Note, 'id'>>) => void;
  remove: (id: string) => void;
  setWidgetNote: (id: string | null) => void;
};

function sorted(items: Note[]): Note[] {
  return [...items].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt),
  );
}

export const useNotes = create<NotesState>()(
  persist(
    (set, get) => {
      const commit = (items: Note[], widgetNoteId = get().widgetNoteId) => {
        set({ items: sorted(items), widgetNoteId });
        syncNoteWidget(get().items, get().widgetNoteId);
      };
      return {
        items: [],
        widgetNoteId: null,

        create(color) {
          const note: Note = {
            id: newId('note'),
            title: '',
            body: '',
            color,
            emoji: '✦',
            pinned: false,
            updatedAt: new Date().toISOString(),
          };
          commit([note, ...get().items]);
          return note;
        },

        update(id, patch) {
          commit(
            get().items.map((n) =>
              n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n,
            ),
          );
        },

        remove(id) {
          const widgetNoteId = get().widgetNoteId === id ? null : get().widgetNoteId;
          commit(
            get().items.filter((n) => n.id !== id),
            widgetNoteId,
          );
        },

        setWidgetNote(id) {
          commit(get().items, id);
        },
      };
    },
    {
      name: 'nix.notes',
      storage: persistStorage,
      partialize: (s) => ({ items: s.items, widgetNoteId: s.widgetNoteId }),
      onRehydrateStorage: () => (state) => {
        if (state) syncNoteWidget(state.items, state.widgetNoteId);
      },
    },
  ),
);
