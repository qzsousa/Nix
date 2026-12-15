import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useNixTheme } from '@/theme/use-nix-theme';

import { NixText } from './NixText';

/** Expressões da caveira do nix (traço em alfa, tingido com a cor do tema). */
export const Faces = {
  neutro: require('../../assets/images/faces/neutro.png'),
  triste: require('../../assets/images/faces/triste.png'),
  feliz: require('../../assets/images/faces/feliz.png'),
  surpreso: require('../../assets/images/faces/surpreso.png'),
  bravo: require('../../assets/images/faces/bravo.png'),
} as const;

export type Face = keyof typeof Faces;

/** Estado vazio com a caveira do nix flutuando devagar. */
export function EmptyState({ face, title, hint }: { face: Face; title: string; hint: string }) {
  const t = useNixTheme();
  const y = useSharedValue(0);
  useEffect(() => {
    y.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [y]);
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * y.value }, { rotate: `${-4 + y.value * 8}deg` }] }));
  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.face, float]}>
        <Image source={Faces[face]} tintColor={t.text} contentFit="contain" style={StyleSheet.absoluteFill} accessible={false} />
      </Animated.View>
      <NixText variant="heading" style={{ textAlign: 'center' }}>
        {title}
      </NixText>
      <NixText variant="soft" style={{ textAlign: 'center', marginTop: 6 }}>
        {hint}
      </NixText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  face: { width: 96, height: 96, marginBottom: 16, opacity: 0.9 },
});
