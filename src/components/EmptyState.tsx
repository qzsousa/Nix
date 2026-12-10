import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { NixText } from './NixText';

/** Estado vazio com um emoji que flutua devagar. */
export function EmptyState({ emoji, title, hint }: { emoji: string; title: string; hint: string }) {
  const y = useSharedValue(0);
  useEffect(() => {
    y.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [y]);
  const float = useAnimatedStyle(() => ({ transform: [{ translateY: -8 * y.value }, { rotate: `${-4 + y.value * 8}deg` }] }));
  return (
    <View style={styles.wrap}>
      <Animated.Text style={[styles.emoji, float]}>{emoji}</Animated.Text>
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
  emoji: { fontSize: 56, marginBottom: 16 },
});
