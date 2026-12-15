import { renderHook } from '@testing-library/react-native';
import { Keyboard, TextInput, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { revealDelta, useKeyboardScroll } from '../use-keyboard-scroll';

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

  it('não mexe em campo mais alto que a área visível com o topo à vista (nota longa)', () => {
    expect(revealDelta(viewport, { y: 150, height: 900 })).toBe(0);
    expect(revealDelta(viewport, { y: 150, height: 380 })).toBe(0);
  });

  it('rola campo que cabe só com a folga de baixo', () => {
    // 360 + 24 cabe em 400: termina em 476
    expect(revealDelta(viewport, { y: 150, height: 360 })).toBe(34);
  });

  it('traz o topo de um campo alto que ficou embaixo do teclado', () => {
    // topo em 520 (abaixo da área) → vai para 100 + 24 = 124
    expect(revealDelta(viewport, { y: 520, height: 400 })).toBe(396);
  });

  it('traz o topo de um campo alto que ficou acima da área', () => {
    expect(revealDelta(viewport, { y: 40, height: 900 })).toBe(-84);
  });
});

type Measure = (cb: (x: number, y: number, w: number, h: number) => void) => void;
const frame =
  (y: number, h: number): Measure =>
  (cb) =>
    cb(0, y, 300, h);

const kb = (screenY: number) => ({ endCoordinates: { screenY } });

describe('useKeyboardScroll', () => {
  let show: ((e: { endCoordinates: { screenY: number } }) => void) | undefined;
  const remove = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    show = undefined;
    remove.mockClear();
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((event: string, cb: typeof show) => {
      if (event === 'keyboardDidShow') show = cb;
      return { remove };
    }) as unknown as typeof Keyboard.addListener);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  async function setup(input: { y: number; h: number } | null, offsetY: number) {
    const { result, unmount } = await renderHook(() => useKeyboardScroll());
    const scrollTo = jest.fn();
    const props = result.current;
    (props.ref as { current: unknown }).current = {
      scrollTo,
      getNativeScrollRef: () => ({ measureInWindow: frame(100, 400) }),
    };
    jest
      .spyOn(TextInput.State, 'currentlyFocusedInput')
      .mockReturnValue((input ? { measureInWindow: frame(input.y, input.h) } : null) as never);
    props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: offsetY } } } as NativeSyntheticEvent<NativeScrollEvent>);
    return { scrollTo, unmount };
  }

  it('rola a partir do offset atual só depois de o layout assentar', async () => {
    const { scrollTo } = await setup({ y: 600, h: 40 }, 300);
    show?.(kb(520));
    jest.advanceTimersByTime(149);
    expect(scrollTo).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 464, animated: true });
  });

  it('não passa do topo ao rolar para cima', async () => {
    const { scrollTo } = await setup({ y: 50, h: 40 }, 10);
    show?.(kb(520));
    jest.runAllTimers();
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  });

  it('não rola sem campo focado nem com o campo visível', async () => {
    const a = await setup(null, 0);
    show?.(kb(520));
    jest.runAllTimers();
    expect(a.scrollTo).not.toHaveBeenCalled();
    await a.unmount();
    const b = await setup({ y: 200, h: 40 }, 0);
    show?.(kb(520));
    jest.runAllTimers();
    expect(b.scrollTo).not.toHaveBeenCalled();
  });

  it('limita a área visível pelo topo do teclado quando o padding fica curto', async () => {
    // ScrollView vai até 500, mas o teclado começa em 420 (ex.: modal no iOS):
    // campo em 400..440 precisa terminar em 420 - 24 = 396.
    const { scrollTo } = await setup({ y: 400, h: 40 }, 100);
    show?.(kb(420));
    jest.runAllTimers();
    expect(scrollTo).toHaveBeenCalledWith({ y: 144, animated: true });
  });

  it('ignora topo de teclado acima do ScrollView e usa a área inteira', async () => {
    // screenY 80 < topo do ScrollView (100): não pode zerar a área visível
    const { scrollTo } = await setup({ y: 200, h: 40 }, 0);
    show?.(kb(80));
    jest.runAllTimers();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('remove o listener e cancela a medição pendente ao desmontar', async () => {
    const { scrollTo, unmount } = await setup({ y: 600, h: 40 }, 0);
    show?.(kb(520));
    await unmount();
    jest.runAllTimers();
    expect(remove).toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
