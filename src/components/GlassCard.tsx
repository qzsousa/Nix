import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string; glow?: boolean };

/** Superfície de vidro fosco, com borda luminosa e brilho opcional. */
export function GlassCard({ children, style, tint, glow }: Props) {
  const t = useNixTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: t.surface,
          borderColor: tint ? `${tint}55` : t.border,
          shadowColor: tint ?? t.accent.main,
          shadowOpacity: glow ? 0.45 : 0,
        },
        style,
      ]}>
      {tint ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tint, { backgroundColor: `${tint}14` }]} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: 16,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    overflow: 'visible',
  },
  tint: { borderRadius: Radius.lg },
});
