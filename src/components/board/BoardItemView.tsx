import { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { BoardItem } from '@/store/boards';

import { HALF } from './camera';
import { ItemContent } from './ItemContent';

type Props = {
  item: BoardItem;
  selected: boolean;
  scale: SharedValue<number>;
  accent: string;
  shadow: string;
  onSelect: (id: string) => void;
  onMove: (id: string, x: number, y: number) => void;
  onDoubleTap: (id: string) => void;
};

/** Item arrastável do board. Usa coordenadas absolutas divididas pela escala da câmera. */
export function BoardItemView({ item, selected, scale, accent, shadow, onSelect, onMove, onDoubleTap }: Props) {
  const x = useSharedValue(item.x);
  const y = useSharedValue(item.y);
  const lift = useSharedValue(0);
  const last = useSharedValue({ x: 0, y: 0 });

  useEffect(() => {
    x.set(item.x);
    y.set(item.y);
  }, [item.x, item.y, x, y]);

  useEffect(() => {
    lift.set(withSpring(selected ? 1 : 0, { damping: 14, stiffness: 220 }));
  }, [selected, lift]);

  const select = useCallback(() => onSelect(item.id), [onSelect, item.id]);
  const move = useCallback((nx: number, ny: number) => onMove(item.id, nx, ny), [onMove, item.id]);
  const doubleTap = useCallback(() => onDoubleTap(item.id), [onDoubleTap, item.id]);

  const pan = usePanGesture({
    minDistance: 3,
    maxPointers: 1,
    onActivate: (e) => {
      last.value = { x: e.absoluteX, y: e.absoluteY };
      scheduleOnRN(select);
    },
    onUpdate: (e) => {
      x.set(x.get() + (e.absoluteX - last.value.x) / scale.value);
      y.set(y.get() + (e.absoluteY - last.value.y) / scale.value);
      last.value = { x: e.absoluteX, y: e.absoluteY };
    },
    onDeactivate: () => {
      scheduleOnRN(move, Math.round(x.value), Math.round(y.value));
    },
  });
  const tap = useTapGesture({ onActivate: () => scheduleOnRN(select) });
  const double = useTapGesture({ numberOfTaps: 2, onActivate: () => scheduleOnRN(doubleTap) });
  const gesture = useSimultaneousGestures(pan, useExclusiveGestures(double, tap));

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value + HALF },
      { translateY: y.value + HALF },
      { rotate: `${item.rotation}deg` },
      { scale: 1 + lift.value * 0.04 },
    ],
    shadowOpacity: 0.35 + lift.value * 0.45,
    shadowRadius: 12 + lift.value * 14,
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.item,
          { width: item.w, height: item.h, zIndex: item.z, shadowColor: selected ? accent : shadow },
          style,
        ]}>
        <ItemContent item={item} />
        {selected ? <Animated.View pointerEvents="none" style={[styles.ring, { borderColor: accent }]} /> : null}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  item: { position: 'absolute', left: 0, top: 0, shadowOffset: { width: 0, height: 10 } },
  ring: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, margin: -6, borderWidth: 1.5, borderRadius: 14, borderStyle: 'dashed' },
});
