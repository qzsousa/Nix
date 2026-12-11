import { useSyncExternalStore } from 'react';

/** O pedaço da API do middleware `persist` do zustand que importa aqui. */
export type PersistedStore = {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (fn: () => void) => () => void;
  };
};

/**
 * `true` quando todas as stores já carregaram do AsyncStorage.
 *
 * Telas com animação de entrada (`entering`) devem esperar por isso antes de
 * montar listas persistidas: no Android a animação congela a posição da view
 * quando começa, e se os itens chegarem depois o layout não se acomoda (a
 * seção de baixo fica por cima da de cima). Passe um array estável (constante
 * de módulo).
 */
export function useHydrated(stores: readonly PersistedStore[]): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const unsubscribe = stores.map((s) => s.persist.onFinishHydration(onChange));
      return () => unsubscribe.forEach((u) => u());
    },
    () => stores.every((s) => s.persist.hasHydrated()),
  );
}
