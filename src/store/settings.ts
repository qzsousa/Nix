import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AccentKey } from '@/theme/palette';

import { persistStorage } from './storage';

export type Tone = 'carinhoso' | 'motivador' | 'direto' | 'divertido' | 'poetico';

export const Tones: { key: Tone; label: string; emoji: string }[] = [
  { key: 'carinhoso', label: 'Carinhoso', emoji: '🫶' },
  { key: 'motivador', label: 'Motivador', emoji: '🔥' },
  { key: 'direto', label: 'Direto', emoji: '⚡' },
  { key: 'divertido', label: 'Divertido', emoji: '😄' },
  { key: 'poetico', label: 'Poético', emoji: '🌙' },
];

type SettingsState = {
  name: string;
  accent: AccentKey;
  tone: Tone;
  stars: boolean;
  haptics: boolean;
  serifTitles: boolean;
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      name: '',
      accent: 'aurora',
      tone: 'carinhoso',
      stars: true,
      haptics: true,
      serifTitles: true,
      set: (patch) => set(patch),
    }),
    { name: 'nix.settings', storage: persistStorage },
  ),
);
