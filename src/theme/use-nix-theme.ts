import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';

import { useSettings } from '@/store/settings';

import { Accents, Fonts, Night } from './palette';

/** Tema atual: base noturna + acento e preferências escolhidos nos ajustes. */
export function useNixTheme() {
  const accentKey = useSettings((s) => s.accent);
  const serifTitles = useSettings((s) => s.serifTitles);
  const stars = useSettings((s) => s.stars);
  return {
    ...Night,
    accent: Accents[accentKey],
    titleFont: serifTitles ? Fonts.display : Fonts.bodyBold,
    stars,
  };
}

export type NixTheme = ReturnType<typeof useNixTheme>;

/** Vibração leve, respeitando a preferência da pessoa. */
export function useHaptic() {
  const enabled = useSettings((s) => s.haptics);
  return useCallback(
    (kind: 'light' | 'medium' | 'success' = 'light') => {
      if (!enabled) return;
      if (kind === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else {
        Haptics.impactAsync(
          kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light,
        ).catch(() => {});
      }
    },
    [enabled],
  );
}
