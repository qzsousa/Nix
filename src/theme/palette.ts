/**
 * Identidade visual do nix: gótica e sombria.
 * Pretos profundos, cinzas-carvão, detalhes em carmesim, vinho ou ouro
 * envelhecido, bordas finas e sombras densas. Todas as cores do app saem
 * daqui: os temas definem a base e o acento é escolhido nos ajustes.
 */

export type ThemeKey = 'sombrio' | 'penumbra';

export type ThemeTokens = {
  key: ThemeKey;
  name: string;
  description: string;
  /** Fundo principal e as pontas do gradiente da tela. */
  bg: string;
  bgDeep: string;
  bgGlow: string;
  /** Superfícies translúcidas (cartões) e sólidas (barras, menus, folhas). */
  surface: string;
  surfaceStrong: string;
  surfaceSolid: string;
  /** Fundo rebaixado (miniaturas, poços). */
  inset: string;
  /** Véu escuro por trás de folhas e menus. */
  scrim: string;
  border: string;
  /** Filetes ornamentais. */
  ornament: string;
  text: string;
  textSoft: string;
  textFaint: string;
  danger: string;
  success: string;
  shadow: string;
  /** Papel envelhecido (polaroides) e tinta escura que vai sobre ele. */
  paper: string;
  ink: string;
  /** Intensidade da textura de ruído sobre o fundo (0–1). */
  grain: number;
};

export const Themes: Record<ThemeKey, ThemeTokens> = {
  sombrio: {
    key: 'sombrio',
    name: 'Sombrio',
    description: 'Breu e carvão, o mais escuro',
    bg: '#0B0A0B',
    bgDeep: '#050405',
    bgGlow: '#170E10',
    surface: 'rgba(232,220,200,0.035)',
    surfaceStrong: 'rgba(232,220,200,0.08)',
    surfaceSolid: '#121012',
    inset: 'rgba(0,0,0,0.55)',
    scrim: 'rgba(0,0,0,0.72)',
    border: 'rgba(176,141,87,0.18)',
    ornament: 'rgba(176,141,87,0.45)',
    text: '#E6DDCD',
    textSoft: 'rgba(230,221,205,0.64)',
    textFaint: 'rgba(230,221,205,0.36)',
    danger: '#C2414B',
    success: '#7FA37A',
    shadow: '#000000',
    paper: '#E2D7C1',
    ink: '#1A1414',
    grain: 0.07,
  },
  penumbra: {
    key: 'penumbra',
    name: 'Penumbra',
    description: 'Escuro, mais contraste e cor',
    bg: '#17131A',
    bgDeep: '#0E0B10',
    bgGlow: '#2B1A26',
    surface: 'rgba(255,240,225,0.06)',
    surfaceStrong: 'rgba(255,240,225,0.12)',
    surfaceSolid: '#221C25',
    inset: 'rgba(0,0,0,0.35)',
    scrim: 'rgba(8,6,10,0.6)',
    border: 'rgba(222,190,140,0.26)',
    ornament: 'rgba(222,190,140,0.6)',
    text: '#F6F0E6',
    textSoft: 'rgba(246,240,230,0.76)',
    textFaint: 'rgba(246,240,230,0.48)',
    danger: '#E2626D',
    success: '#97C490',
    shadow: '#000000',
    paper: '#F0E6D2',
    ink: '#221A1D',
    grain: 0.05,
  },
};

export const DefaultTheme: ThemeKey = 'sombrio';

export type AccentKey = 'carmesim' | 'vinho' | 'ouro' | 'ametista' | 'prata';

type AccentTone = { main: string; deep: string };

export type AccentDef = { key: AccentKey; name: string } & Record<ThemeKey, AccentTone>;

/** Cada acento tem um tom contido (Sombrio) e um mais vivo (Penumbra). */
export const Accents: Record<AccentKey, AccentDef> = {
  carmesim: {
    key: 'carmesim',
    name: 'Carmesim',
    sombrio: { main: '#B3203A', deep: '#5E0B1A' },
    penumbra: { main: '#DC3D57', deep: '#8E1A2E' },
  },
  vinho: {
    key: 'vinho',
    name: 'Vinho',
    sombrio: { main: '#8C2846', deep: '#3E0E1D' },
    penumbra: { main: '#B8436A', deep: '#6E1D38' },
  },
  ouro: {
    key: 'ouro',
    name: 'Ouro velho',
    sombrio: { main: '#B08D57', deep: '#6E5530' },
    penumbra: { main: '#D9B36F', deep: '#9C7A40' },
  },
  ametista: {
    key: 'ametista',
    name: 'Ametista',
    sombrio: { main: '#7D5A8E', deep: '#382641' },
    penumbra: { main: '#A57BBA', deep: '#5E4270' },
  },
  prata: {
    key: 'prata',
    name: 'Prata',
    sombrio: { main: '#9C9AA0', deep: '#55535A' },
    penumbra: { main: '#CBC9D1', deep: '#85838C' },
  },
};

export const DefaultAccent: AccentKey = 'carmesim';

export type Accent = {
  key: AccentKey;
  name: string;
  main: string;
  soft: string;
  glow: string;
  /** Cor de texto/ícone legível sobre o acento. */
  on: string;
  gradient: readonly [string, string];
};

/** Cor de marca fora do app (canal de notificação, widget vazio). */
export const BrandColor = Accents.carmesim.sombrio.main;

/** Cores para notas, lembretes e itens do board. */
export const ItemColors = [
  '#B3203A', // carmesim
  '#B08D57', // ouro velho
  '#7D5A8E', // ametista
  '#4E7A68', // verdete
  '#9A5B3A', // ferrugem
  '#5D6F8F', // ardósia
  '#E2D7C1', // osso
] as const;

/** Tinta escura ou clara, conforme o que fica legível sobre `hex`. */
export function readableOn(hex: string, dark = '#1A1414', light = '#F3EADB'): string {
  const m = /^#?([0-9a-f]{6})/i.exec(hex);
  if (!m) return light;
  const n = parseInt(m[1], 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const lum = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return lum > 0.22 ? dark : light;
}

/** Acento pronto para uso no tema escolhido. Chaves antigas caem no padrão. */
export function resolveAccent(key: string, theme: ThemeKey): Accent {
  const def = Accents[key as AccentKey] ?? Accents[DefaultAccent];
  const tone = def[theme];
  return {
    key: def.key,
    name: def.name,
    main: tone.main,
    soft: `${tone.main}2B`,
    glow: `${tone.main}66`,
    on: readableOn(tone.main),
    gradient: [tone.main, tone.deep],
  };
}

export function resolveTheme(key: string): ThemeTokens {
  return Themes[key as ThemeKey] ?? Themes[DefaultTheme];
}

export const Fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  body: 'Manrope_500Medium',
  bodyBold: 'Manrope_700Bold',
  bodyLight: 'Manrope_400Regular',
} as const;

/** Cantos mais vivos que arredondados, como molduras. */
export const Radius = { sm: 6, md: 10, lg: 14, xl: 20 } as const;
export const Space = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
