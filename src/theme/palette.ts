/**
 * Identidade visual do nix: noturna e etérea.
 * Fundo quase preto azulado, superfícies de vidro e um acento luminoso
 * escolhido pela pessoa nos ajustes.
 */

export const Night = {
  bg: '#07070F',
  bgDeep: '#04040A',
  bgGlow: '#141238',
  surface: 'rgba(255,255,255,0.06)',
  surfaceStrong: 'rgba(255,255,255,0.10)',
  border: 'rgba(255,255,255,0.10)',
  text: '#F2F0FF',
  textSoft: 'rgba(242,240,255,0.66)',
  textFaint: 'rgba(242,240,255,0.38)',
  danger: '#FF6B8B',
  success: '#6BFFC8',
} as const;

export type AccentKey = 'aurora' | 'ciano' | 'nebulosa' | 'ambar' | 'menta';

export type Accent = {
  key: AccentKey;
  name: string;
  main: string;
  soft: string;
  glow: string;
  gradient: readonly [string, string];
};

export const Accents: Record<AccentKey, Accent> = {
  aurora: {
    key: 'aurora',
    name: 'Aurora',
    main: '#9B8CFF',
    soft: 'rgba(155,140,255,0.16)',
    glow: 'rgba(155,140,255,0.45)',
    gradient: ['#9B8CFF', '#5EE7FF'],
  },
  ciano: {
    key: 'ciano',
    name: 'Ciano',
    main: '#5EE7FF',
    soft: 'rgba(94,231,255,0.14)',
    glow: 'rgba(94,231,255,0.40)',
    gradient: ['#5EE7FF', '#6B8CFF'],
  },
  nebulosa: {
    key: 'nebulosa',
    name: 'Nebulosa',
    main: '#FF7AC6',
    soft: 'rgba(255,122,198,0.15)',
    glow: 'rgba(255,122,198,0.42)',
    gradient: ['#FF7AC6', '#9B8CFF'],
  },
  ambar: {
    key: 'ambar',
    name: 'Âmbar',
    main: '#FFB86B',
    soft: 'rgba(255,184,107,0.15)',
    glow: 'rgba(255,184,107,0.40)',
    gradient: ['#FFB86B', '#FF7AC6'],
  },
  menta: {
    key: 'menta',
    name: 'Menta',
    main: '#6BFFC8',
    soft: 'rgba(107,255,200,0.14)',
    glow: 'rgba(107,255,200,0.38)',
    gradient: ['#6BFFC8', '#5EE7FF'],
  },
};

/** Cores para notas, lembretes e itens do board. */
export const ItemColors = [
  '#9B8CFF',
  '#5EE7FF',
  '#FF7AC6',
  '#FFB86B',
  '#6BFFC8',
  '#FF6B8B',
  '#F2F0FF',
] as const;

export const Fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  body: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  bodyLight: 'Manrope_400Regular',
} as const;

export const Radius = { sm: 12, md: 18, lg: 26, xl: 34 } as const;
export const Space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
