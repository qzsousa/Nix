import { revealDelta } from '../use-keyboard-scroll';

describe('revealDelta', () => {
  const viewport = { y: 100, height: 400 }; // área visível: 100..500

  it('não rola quando o campo já está visível', () => {
    expect(revealDelta(viewport, { y: 200, height: 40 })).toBe(0);
  });

  it('rola para baixo quando o campo ficou embaixo do teclado', () => {
    // campo em 600..640 → precisa terminar em 500 - 24 = 476
    expect(revealDelta(viewport, { y: 600, height: 40 })).toBe(164);
  });

  it('rola para cima quando o campo está acima da área visível', () => {
    expect(revealDelta(viewport, { y: 50, height: 40 })).toBe(-74);
  });
});
