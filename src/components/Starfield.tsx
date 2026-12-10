import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

type Star = { x: number; y: number; size: number; delay: number; duration: number; base: number };

/** Gerador determinístico para que as estrelas não mudem a cada render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function TwinklingStar({ star, color }: { star: Star; color: string }) {
  const opacity = useSharedValue(star.base);
  useEffect(() => {
    opacity.set(withDelay(
      star.delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: star.duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(star.base, { duration: star.duration, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
      ),
    ));
  }, [opacity, star]);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[
        styles.star,
        style,
        {
          left: star.x,
          top: star.y,
          width: star.size,
          height: star.size,
          borderRadius: star.size,
          backgroundColor: color,
          shadowColor: color,
        },
      ]}
    />
  );
}

/** Céu estrelado que pisca devagar atrás do conteúdo. */
export function Starfield({ count = 46, color = '#FFFFFF' }: { count?: number; color?: string }) {
  const { width, height } = useWindowDimensions();
  const stars = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: count }, () => ({
      x: rand() * width,
      y: rand() * height,
      size: rand() < 0.85 ? 1.5 + rand() * 1.2 : 2.8 + rand() * 1.4,
      delay: rand() * 4000,
      duration: 1800 + rand() * 2600,
      base: 0.12 + rand() * 0.3,
    }));
  }, [count, width, height]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {stars.map((star, i) => (
        <TwinklingStar key={i} star={star} color={color} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  star: { position: 'absolute', shadowOpacity: 0.9, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } },
});
