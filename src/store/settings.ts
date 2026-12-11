import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { Accents, DefaultAccent, DefaultTheme, Themes, type AccentKey, type ThemeKey } from '@/theme/palette';

import { persistStorage } from './storage';

export type Tone = 'carinhoso' | 'motivador' | 'direto' | 'divertido' | 'poetico';

export const Tones: { key: Tone; label: string; emoji: string }[] = [
  { key: 'carinhoso', label: 'Carinhoso', emoji: '🫶' },
  { key: 'motivador', label: 'Motivador', emoji: '🔥' },
  { key: 'direto', label: 'Direto', emoji: '⚡' },
  { key: 'divertido', label: 'Divertido', emoji: '😄' },
  { key: 'poetico', label: 'Poético', emoji: '🌙' },
];

type SettingsData = {
  name: string;
  theme: ThemeKey;
  accent: AccentKey;
  tone: Tone;
  haptics: boolean;
  serifTitles: boolean;
};

type SettingsState = SettingsData & {
  set: (patch: Partial<SettingsData>) => void;
};

export const SETTINGS_VERSION = 1;

/**
 * v0 → v1: o tema estrelado saiu. Acentos antigos (aurora, ciano…) viram o
 * padrão, entra a escolha de tema e a opção de estrelas deixa de existir.
 */
export function migrateSettings(persisted: unknown): Partial<SettingsData> {
  const { stars: _stars, ...rest } = (persisted ?? {}) as Record<string, unknown>;
  const accent = rest.accent as string;
  const theme = rest.theme as string;
  return {
    ...(rest as Partial<SettingsData>),
    accent: accent in Accents ? (accent as AccentKey) : DefaultAccent,
    theme: theme in Themes ? (theme as ThemeKey) : DefaultTheme,
  };
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      name: '',
      theme: DefaultTheme,
      accent: DefaultAccent,
      tone: 'carinhoso',
      haptics: true,
      serifTitles: true,
      set: (patch) => set(patch),
    }),
    {
      name: 'nix.settings',
      storage: persistStorage,
      version: SETTINGS_VERSION,
      migrate: (persisted) => migrateSettings(persisted) as SettingsState,
    },
  ),
);
