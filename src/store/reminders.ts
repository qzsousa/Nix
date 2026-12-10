import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { cancelReminder, scheduleReminder, snoozeReminder } from '@/lib/notifications';
import type { Reminder } from '@/lib/reminder-model';

import { newId, persistStorage } from './storage';

export type ReminderDraft = Omit<Reminder, 'id' | 'notificationIds' | 'done' | 'createdAt'>;

type RemindersState = {
  items: Reminder[];
  save: (draft: ReminderDraft, id?: string) => Promise<Reminder>;
  remove: (id: string) => Promise<void>;
  toggleDone: (id: string) => Promise<void>;
  snooze: (id: string) => Promise<void>;
};

export const useReminders = create<RemindersState>()(
  persist(
    (set, get) => ({
      items: [],

      async save(draft, id) {
        const existing = id ? get().items.find((r) => r.id === id) : undefined;
        if (existing) await cancelReminder(existing.notificationIds);
        const base: Reminder = {
          ...draft,
          id: existing?.id ?? newId('rem'),
          createdAt: existing?.createdAt ?? new Date().toISOString(),
          done: false,
          notificationIds: [],
        };
        const notificationIds = await scheduleReminder(base).catch(() => []);
        const saved = { ...base, notificationIds };
        set((s) => ({
          items: existing
            ? s.items.map((r) => (r.id === saved.id ? saved : r))
            : [saved, ...s.items],
        }));
        return saved;
      },

      async remove(id) {
        const r = get().items.find((x) => x.id === id);
        if (r) await cancelReminder(r.notificationIds);
        set((s) => ({ items: s.items.filter((x) => x.id !== id) }));
      },

      async toggleDone(id) {
        const r = get().items.find((x) => x.id === id);
        if (!r) return;
        let notificationIds = r.notificationIds;
        if (!r.done) {
          await cancelReminder(r.notificationIds);
          notificationIds = [];
        } else {
          notificationIds = await scheduleReminder(r).catch(() => []);
        }
        set((s) => ({
          items: s.items.map((x) => (x.id === id ? { ...x, done: !x.done, notificationIds } : x)),
        }));
      },

      async snooze(id) {
        const r = get().items.find((x) => x.id === id);
        if (r) await snoozeReminder(r).catch(() => {});
      },
    }),
    { name: 'nix.reminders', storage: persistStorage },
  ),
);
