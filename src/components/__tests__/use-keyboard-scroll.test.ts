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

  it('não mexe em campo mais alto que a área visível (nota longa)', () => {
    expect(revealDelta(viewport, { y: 150, height: 900 })).toBe(0);
    expect(revealDelta(viewport, { y: 150, height: 360 })).toBe(0);
  });
});

type Measure = (cb: (x: number, y: number, w: number, h: number) => void) => void;
const frame =
  (y: number, h: number): Measure =>
  (cb) =>
    cb(0, y, 300, h);

describe('useKeyboardScroll', () => {
  let show: (() => void) | undefined;
  const remove = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    show = undefined;
    remove.mockClear();
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((event: string, cb: () => void) => {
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
    show?.();
    jest.advanceTimersByTime(149);
    expect(scrollTo).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(scrollTo).toHaveBeenCalledWith({ y: 464, animated: true });
  });

  it('não passa do topo ao rolar para cima', async () => {
    const { scrollTo } = await setup({ y: 50, h: 40 }, 10);
    show?.();
    jest.runAllTimers();
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  });

  it('não rola sem campo focado nem com o campo visível', async () => {
    const a = await setup(null, 0);
    show?.();
    jest.runAllTimers();
    expect(a.scrollTo).not.toHaveBeenCalled();
    await a.unmount();
    const b = await setup({ y: 200, h: 40 }, 0);
    show?.();
    jest.runAllTimers();
    expect(b.scrollTo).not.toHaveBeenCalled();
  });

  it('remove o listener e cancela a medição pendente ao desmontar', async () => {
    const { scrollTo, unmount } = await setup({ y: 600, h: 40 }, 0);
    show?.();
    await unmount();
    jest.runAllTimers();
    expect(remove).toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
