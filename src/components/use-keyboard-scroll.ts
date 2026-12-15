import { useEffect, useRef } from 'react';
import { Keyboard, TextInput, type KeyboardEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewInstance } from 'react-native';

/** Folga entre o campo focado e a borda de cima do teclado. */
const MARGIN = 24;
/**
 * Espera o layout assentar antes de medir: no Android o KeyboardAvoidingView
 * aplica o padding a partir do mesmo `keyboardDidShow`; no iOS, desde o
 * `keyboardWillShow`. Em ambos o relayout é assíncrono.
 */
const SETTLE_MS = 150;

type Frame = { y: number; height: number };

/**
 * Quanto rolar (positivo = para baixo) para o campo caber na área visível do
 * ScrollView com `MARGIN` de folga embaixo; 0 se já está visível. Coordenadas
 * de janela.
 *
 * Campo mais alto que a área visível (ex.: corpo de uma nota longa) não é
 * alinhado pela borda de baixo, o que jogaria o cursor para fora da tela: só
 * rola se o topo dele estiver acima da área ou abaixo da folga de baixo (inclui
 * o topo visível mas dentro dessa folga), para levá-lo a `MARGIN` do topo. Dentro do
 * campo, manter o cursor visível fica com a rolagem do sistema (a confirmar no
 * teste manual com nota longa).
 */
export function revealDelta(viewport: Frame, input: Frame): number {
  const top = viewport.y + MARGIN;
  const bottom = viewport.y + viewport.height - MARGIN;
  if (input.height + MARGIN > viewport.height) {
    if (input.y < viewport.y || input.y > bottom) return input.y - top;
    return 0;
  }
  const below = input.y + input.height - bottom;
  if (below > 0) return below;
  const above = top - input.y;
  if (above > 0) return -above;
  return 0;
}

/**
 * Quando o teclado abre, rola o ScrollView até o campo focado ficar visível.
 *
 * O KeyboardAvoidingView só encolhe a área útil; o ScrollView não rola sozinho
 * até um campo que ficou embaixo do teclado (ex.: a prévia da notificação, no
 * fim do editor de lembrete). Espalhe `scrollProps` no ScrollView.
 *
 * Pressupõe que os campos da tela estão dentro desse ScrollView, e só age na
 * abertura do teclado (trocar de campo com o teclado aberto fica com o sistema).
 */
export function useKeyboardScroll() {
  const ref = useRef<ScrollViewInstance>(null);
  const offset = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = Keyboard.addListener('keyboardDidShow', (e: KeyboardEvent) => {
      const keyboardTop = e.endCoordinates.screenY;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput();
        const scroll = ref.current;
        const node = scroll?.getNativeScrollRef();
        if (!input || !scroll || !node) return;
        node.measureInWindow((_sx: number, sy: number, _sw: number, sh: number) => {
          input.measureInWindow((_ix, iy, _iw, ih) => {
            // Usa o topo real do teclado: se o padding do KeyboardAvoidingView
            // ficar curto (ex.: modal no iOS), a área visível não o atravessa.
            const bottom = keyboardTop > sy ? Math.min(sy + sh, keyboardTop) : sy + sh;
            const delta = revealDelta({ y: sy, height: bottom - sy }, { y: iy, height: ih });
            if (delta !== 0) scroll.scrollTo({ y: Math.max(0, offset.current + delta), animated: true });
          });
        });
      }, SETTLE_MS);
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  const scrollProps = {
    ref,
    scrollEventThrottle: 16,
    onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      offset.current = e.nativeEvent.contentOffset.y;
    },
  };
  return scrollProps;
}
