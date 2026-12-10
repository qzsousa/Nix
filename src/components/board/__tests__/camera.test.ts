import { cameraToFit, clampScale, MAX_SCALE, MIN_SCALE, screenToWorld, zoomAround } from '@/components/board/camera';

describe('câmera do board', () => {
  it('limita o zoom', () => {
    expect(clampScale(100)).toBe(MAX_SCALE);
    expect(clampScale(0.01)).toBe(MIN_SCALE);
  });

  it('zoom mantém o ponto do mundo sob o foco', () => {
    const start = { x: 100, y: 50, scale: 1 };
    const before = screenToWorld(200, 300, start);
    const cam = zoomAround(start, 200, 300, 200, 300, 2);
    const after = screenToWorld(200, 300, cam);
    expect(cam.scale).toBe(2);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
  });

  it('enquadrar centraliza os itens', () => {
    const cam = cameraToFit([{ x: 0, y: 0, w: 100, h: 100 }], 400, 800);
    const center = screenToWorld(200, 400, cam);
    expect(center.x).toBeCloseTo(50);
    expect(center.y).toBeCloseTo(50);
  });
});
