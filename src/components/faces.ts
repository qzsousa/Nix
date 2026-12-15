/** Expressões da caveira do nix (traço em alfa, para tingir com a cor do tema). */
export const Faces = {
  neutro: require('../../assets/images/faces/neutro.png'),
  triste: require('../../assets/images/faces/triste.png'),
  feliz: require('../../assets/images/faces/feliz.png'),
  surpreso: require('../../assets/images/faces/surpreso.png'),
  bravo: require('../../assets/images/faces/bravo.png'),
} as const;

export type Face = keyof typeof Faces;
