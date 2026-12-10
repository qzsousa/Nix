// Declarações para imports de CSS (Expo web). Versionadas para que a typecheck
// funcione em worktrees novas, sem depender do expo-env.d.ts gerado.
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
declare module '*.css';
