import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useNixTheme } from '@/theme/use-nix-theme';

const grain = require('../../assets/textures/grain.png');

/** Fundo gótico: gradiente de carvão, véu do acento no topo, vinheta e grão. */
export function Backdrop() {
  const t = useNixTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={[t.bgGlow, t.bg, t.bgDeep]} locations={[0, 0.4, 1]} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={[t.accent.soft, 'transparent']} style={styles.veil} />
      <Image source={grain} resizeMode="repeat" style={[StyleSheet.absoluteFill, { opacity: t.grain }]} />
      <LinearGradient colors={['transparent', t.scrim]} locations={[0.55, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

type ScreenProps = { children: ReactNode; padded?: boolean; style?: ViewStyle; edgeTop?: boolean };

/** Fundo padrão do nix. */
export function Screen({ children, padded = true, style, edgeTop = true }: ScreenProps) {
  const t = useNixTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { backgroundColor: t.bg }]}>
      <Backdrop />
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
  veil: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
});
