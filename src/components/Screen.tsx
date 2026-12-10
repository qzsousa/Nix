import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNixTheme } from '@/theme/use-nix-theme';

import { Starfield } from './Starfield';

/** Brilho do acento que flutua devagar no topo da tela. */
function DriftingGlow({ color }: { color: string }) {
  const { width } = useWindowDimensions();
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 9000, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [t]);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: -width * 0.25 + t.value * width * 0.5 }, { scale: 1 + t.value * 0.15 }],
    opacity: 0.55 + t.value * 0.25,
  }));
  return (
    <Animated.View pointerEvents="none" style={[styles.glow, { width: width * 1.1, left: -width * 0.05 }, style]}>
      <LinearGradient colors={[color, 'transparent']} style={StyleSheet.absoluteFill} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} />
    </Animated.View>
  );
}

type ScreenProps = { children: ReactNode; padded?: boolean; style?: ViewStyle; edgeTop?: boolean };

/** Fundo padrão do nix: gradiente noturno, brilho do acento e estrelas. */
export function Screen({ children, padded = true, style, edgeTop = true }: ScreenProps) {
  const t = useNixTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <LinearGradient colors={[t.bgGlow, t.bg, t.bgDeep]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <DriftingGlow color={t.accent.soft} />
      {t.stars ? <Starfield color={t.text} /> : null}
      <View
        style={[
          styles.content,
          { paddingTop: edgeTop ? insets.top + 8 : 0 },
          padded ? styles.padded : null,
          style,
        ]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flex: 1 },
  padded: { paddingHorizontal: 20 },
  glow: { position: 'absolute', top: -120, height: 420, borderRadius: 400, overflow: 'hidden' },
});
