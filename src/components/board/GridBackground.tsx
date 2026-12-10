import { Canvas, Points, vec } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

type Props = {
  camX: SharedValue<number>;
  camY: SharedValue<number>;
  scale: SharedValue<number>;
  width: number;
  height: number;
  color: string;
};

/** Grade de pontos que acompanha a câmera, dando a sensação de espaço infinito. */
export function GridBackground({ camX, camY, scale, width, height, color }: Props) {
  const points = useDerivedValue(() => {
    let gap = 36 * scale.value;
    while (gap < 18) gap *= 2;
    const ox = ((camX.value % gap) + gap) % gap;
    const oy = ((camY.value % gap) + gap) % gap;
    const out = [];
    for (let x = ox; x < width; x += gap) {
      for (let y = oy; y < height; y += gap) {
        out.push(vec(x, y));
      }
    }
    return out;
  });
  const strokeWidth = useDerivedValue(() => Math.max(1.2, Math.min(2.6, 2 * scale.value)));

  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Points points={points} mode="points" color={color} strokeWidth={strokeWidth} strokeCap="round" />
    </Canvas>
  );
}
