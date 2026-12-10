/**
 * Matemática da câmera do board infinito.
 * Um ponto do mundo (wx, wy) aparece na tela em (cx + wx * s, cy + wy * s).
 * Todas as funções são worklets para rodar na thread de UI durante os gestos.
 */

export const MIN_SCALE = 0.25;
export const MAX_SCALE = 3;
/** Tamanho do "mundo" renderizado; ±WORLD/2 em cada eixo a partir da origem. */
export const WORLD = 20000;
export const HALF = WORLD / 2;

export type Camera = { x: number; y: number; scale: number };

export function clampScale(s: number): number {
  'worklet';
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

export function screenToWorld(px: number, py: number, cam: Camera): { x: number; y: number } {
  'worklet';
  return { x: (px - cam.x) / cam.scale, y: (py - cam.y) / cam.scale };
}

/**
 * Zoom ancorado: o ponto do mundo que estava sob o foco (fx0, fy0) no início
 * do gesto continua sob o foco atual (fx, fy) com a nova escala.
 */
export function zoomAround(start: Camera, fx0: number, fy0: number, fx: number, fy: number, factor: number): Camera {
  'worklet';
  const scale = clampScale(start.scale * factor);
  const wx = (fx0 - start.x) / start.scale;
  const wy = (fy0 - start.y) / start.scale;
  return { x: fx - wx * scale, y: fy - wy * scale, scale };
}

/** Mantém a câmera dentro do mundo renderizado. */
export function clampCamera(cam: Camera, viewW: number, viewH: number): Camera {
  'worklet';
  const minX = viewW - HALF * cam.scale;
  const maxX = HALF * cam.scale;
  const minY = viewH - HALF * cam.scale;
  const maxY = HALF * cam.scale;
  return {
    scale: cam.scale,
    x: Math.min(maxX, Math.max(minX, cam.x)),
    y: Math.min(maxY, Math.max(minY, cam.y)),
  };
}

/** Câmera que centraliza um retângulo do mundo na tela. */
export function cameraToFit(
  items: { x: number; y: number; w: number; h: number }[],
  viewW: number,
  viewH: number,
): Camera {
  if (items.length === 0) return { x: viewW / 2, y: viewH / 2, scale: 1 };
  const minX = Math.min(...items.map((i) => i.x));
  const minY = Math.min(...items.map((i) => i.y));
  const maxX = Math.max(...items.map((i) => i.x + i.w));
  const maxY = Math.max(...items.map((i) => i.y + i.h));
  const pad = 60;
  const scale = clampScale(Math.min(viewW / (maxX - minX + pad * 2), viewH / (maxY - minY + pad * 2), 1.2));
  return {
    scale,
    x: viewW / 2 - ((minX + maxX) / 2) * scale,
    y: viewH / 2 - ((minY + maxY) / 2) * scale,
  };
}
