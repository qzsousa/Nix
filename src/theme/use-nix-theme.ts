import * as Haptics from 'expo-haptics';
import { useCallback, useMemo } from 'react';

import { useSettings } from '@/store/settings';

import { Fonts, resolveAccent, resolveTheme } from './palette';

/** Tema atual: base do tema escolhido + acento e preferências dos ajustes. */
export function useNixTheme() {
  const themeKey = useSettings((s) => s.theme);
  const accentKey = useSettings((s) => s.accent);
  const serifTitles = useSettings((s) => s.serifTitles);
  return useMemo(() => {
    const base = resolveTheme(themeKey);
    return {
      ...base,
      accent: resolveAccent(accentKey, base.key),
      titleFont: serifTitles ? Fonts.display : Fonts.bodyBold,
    };
  }, [themeKey, accentKey, serifTitles]);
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
