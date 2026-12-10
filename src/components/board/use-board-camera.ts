import { useCallback } from 'react';
import {
  useExclusiveGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import { useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { clampCamera, screenToWorld, zoomAround, type Camera } from './camera';

type Options = {
  initial: Camera;
  width: number;
  height: number;
  onCameraEnd: (cam: Camera) => void;
  onBackgroundTap: () => void;
  onBackgroundDoubleTap: (worldX: number, worldY: number) => void;
};

/** Câmera do board: arrastar com um dedo, pinça para zoom, toques no fundo. */
export function useBoardCamera({ initial, width, height, onCameraEnd, onBackgroundTap, onBackgroundDoubleTap }: Options) {
  const camX = useSharedValue(initial.x);
  const camY = useSharedValue(initial.y);
  const scale = useSharedValue(initial.scale);
  const start = useSharedValue<Camera>(initial);
  const focal0 = useSharedValue({ x: 0, y: 0 });

  const persist = useCallback((x: number, y: number, s: number) => onCameraEnd({ x, y, scale: s }), [onCameraEnd]);

  const apply = (cam: Camera) => {
    'worklet';
    const c = clampCamera(cam, width, height);
    camX.value = c.x;
    camY.value = c.y;
    scale.value = c.scale;
  };

  const pan = usePanGesture({
    minDistance: 6,
    maxPointers: 1,
    onActivate: () => {
      start.value = { x: camX.value, y: camY.value, scale: scale.value };
    },
    onUpdate: (e) => {
      apply({ x: start.value.x + e.translationX, y: start.value.y + e.translationY, scale: scale.value });
    },
    onDeactivate: () => {
      scheduleOnRN(persist, camX.value, camY.value, scale.value);
    },
  });

  const pinch = usePinchGesture({
    onActivate: (e) => {
      start.value = { x: camX.value, y: camY.value, scale: scale.value };
      focal0.value = { x: e.focalX, y: e.focalY };
    },
    onUpdate: (e) => {
      apply(zoomAround(start.value, focal0.value.x, focal0.value.y, e.focalX, e.focalY, e.scale));
    },
    onDeactivate: () => {
      scheduleOnRN(persist, camX.value, camY.value, scale.value);
    },
  });

  const tap = useTapGesture({
    onActivate: () => {
      scheduleOnRN(onBackgroundTap);
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    onActivate: (e) => {
      const w = screenToWorld(e.x, e.y, { x: camX.value, y: camY.value, scale: scale.value });
      scheduleOnRN(onBackgroundDoubleTap, w.x, w.y);
    },
  });

  const taps = useExclusiveGestures(doubleTap, tap);
  const gesture = useSimultaneousGestures(pan, pinch, taps);

  /** Move a câmera com uma mola suave (ex.: botão "enquadrar tudo"). */
  const animateTo = useCallback(
    (cam: Camera) => {
      const c = clampCamera(cam, width, height);
      const spring = { damping: 20, stiffness: 120 };
      camX.set(withSpring(c.x, spring));
      camY.set(withSpring(c.y, spring));
      scale.set(withSpring(c.scale, spring));
      onCameraEnd(c);
    },
    [camX, camY, scale, width, height, onCameraEnd],
  );

  return { camX, camY, scale, gesture, animateTo };
}
