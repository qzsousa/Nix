import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string; glow?: boolean };

/** Superfície escura emoldurada por filete fino, com sombra densa. */
export function GlassCard({ children, style, tint, glow }: Props) {
  const t = useNixTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: t.surface,
          borderColor: tint ? `${tint}66` : t.border,
          shadowColor: glow && tint ? tint : t.shadow,
          shadowOpacity: glow ? 0.5 : 0.35,
        },
        style,
      ]}>
      {tint ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.tint, { backgroundColor: `${tint}12` }]} /> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: 16,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 0,
    overflow: 'visible',
  },
  tint: { borderRadius: Radius.lg },
});
