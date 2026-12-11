import { act, renderHook } from '@testing-library/react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { useHydrated } from '../use-hydrated';

/** Store persistida cujo armazenamento só responde quando `release()` é chamado. */
function slowStore(saved: unknown) {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const storage = createJSONStorage(() => ({
    getItem: async () => {
      await gate;
      return JSON.stringify({ state: saved, version: 0 });
    },
    setItem: async () => {},
    removeItem: async () => {},
  }));
  const useStore = create<{ items: string[] }>()(persist(() => ({ items: [] as string[] }), { name: 'teste', storage }));
  return { useStore, release };
}

describe('useHydrated', () => {
  it('fica false até todas as stores carregarem e então vira true com os dados', async () => {
    const a = slowStore({ items: ['nota'] });
    const b = slowStore({ items: ['quadro'] });
    const stores = [a.useStore, b.useStore];
    const { result } = await renderHook(() => ({ hydrated: useHydrated(stores), items: a.useStore((s) => s.items) }));

    expect(result.current.hydrated).toBe(false);

    await act(async () => a.release());
    expect(result.current.hydrated).toBe(false);

    await act(async () => b.release());
    expect(result.current.hydrated).toBe(true);
    expect(result.current.items).toEqual(['nota']);
  });
});
