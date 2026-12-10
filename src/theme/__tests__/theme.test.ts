import { migrateSettings } from '@/store/settings';
import { Accents, readableOn, resolveAccent, resolveTheme, Themes } from '@/theme/palette';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => {}),
  removeItem: jest.fn(async () => {}),
}));

describe('temas', () => {
  it('tem os dois temas com os mesmos tokens', () => {
    expect(Object.keys(Themes)).toEqual(['sombrio', 'penumbra']);
    expect(Object.keys(Themes.penumbra).sort()).toEqual(Object.keys(Themes.sombrio).sort());
  });

  it('cai no Sombrio para chave desconhecida', () => {
    expect(resolveTheme('estrelado').key).toBe('sombrio');
    expect(resolveTheme('penumbra').key).toBe('penumbra');
  });

  it('resolve o acento conforme o tema, com fallback para carmesim', () => {
    expect(resolveAccent('ouro', 'sombrio').main).toBe(Accents.ouro.sombrio.main);
    expect(resolveAccent('ouro', 'penumbra').main).toBe(Accents.ouro.penumbra.main);
    expect(resolveAccent('aurora', 'sombrio').key).toBe('carmesim');
    expect(resolveAccent('carmesim', 'sombrio').gradient).toHaveLength(2);
  });

  it('escolhe tinta legível sobre o acento', () => {
    expect(readableOn('#B3203A')).toBe('#F3EADB');
    expect(readableOn('#D9B36F')).toBe('#1A1414');
  });
});

describe('migrateSettings', () => {
  it('converte ajustes do tema estrelado', () => {
    const out = migrateSettings({ name: 'Ana', accent: 'aurora', stars: true, haptics: false });
    expect(out).toEqual({ name: 'Ana', accent: 'carmesim', theme: 'sombrio', haptics: false });
  });

  it('preserva escolhas válidas', () => {
    expect(migrateSettings({ accent: 'vinho', theme: 'penumbra' })).toMatchObject({ accent: 'vinho', theme: 'penumbra' });
  });

  it('aguenta estado vazio', () => {
    expect(migrateSettings(undefined)).toEqual({ accent: 'carmesim', theme: 'sombrio' });
  });
});
