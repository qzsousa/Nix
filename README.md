# ✦ nix

App mobile noturno e etéreo (React Native + Expo SDK 58) com três partes:

1. **Lembretes com IA** — descreva em linguagem natural ("beber água a cada 2h",
   "dentista sexta às 15h") e o Claude monta o lembrete: título, emoji, horário,
   recorrência, intensidade e o texto da notificação no tom que você escolher
   (carinhoso, motivador, direto, divertido, poético). Notificações com ações
   "Feito ✓" e "Mais 10 min", canais por intensidade no Android.
2. **Notas com widget** — notas em grade, cores, emoji, fixar, busca e salvamento
   automático. Escolha qual nota aparece no widget da tela inicial (Android e iOS).
3. **Quadro dos sonhos infinito** — canvas sem bordas com pan, pinça para zoom e
   grade de pontos; notas adesivas, textos, metas marcáveis, fotos (polaroid) e
   emojis; arrastar, girar, redimensionar, recolorir, trazer para frente.

Personalização em **Ajustes**: seu nome, tema (Sombrio ou Penumbra), cor de destaque
(Carmesim, Vinho, Ouro velho, Ametista, Prata), tom padrão da IA, vibração e títulos com serifa.

## Rodar

```bash
npm ci
cp .env.example .env        # preencha REFLECTION_API_KEY
npx expo run:android        # build de desenvolvimento (necessário para widget)
```

- **Expo Go** funciona para quase tudo, menos o widget (o app detecta e ignora).
- **iOS** a partir do Windows: `npx eas-cli@latest build --profile development --platform ios`.
- **Widget**: segure a tela inicial → Widgets → nix · Nota.
- **IA em produção**: publique a rota `/api/reminder` (ex.: `npx expo export -p web`
  + `npx eas-cli@latest deploy`), defina `REFLECTION_API_KEY` como variável de
  ambiente no EAS Hosting (sem prefixo `EXPO_PUBLIC_`; o `.env` local não vai
  para produção) e `EXPO_PUBLIC_API_ORIGIN` no app.

## Release do APK

```bash
bash scripts/setup-release-signing.sh   # uma vez: keystore + secrets no GitHub
git tag v1.0.0 && git push origin v1.0.0
```

A tag dispara `.github/workflows/release-apk.yml`: roda os gates, faz o prebuild,
compila e assina o APK, publica a release (`-beta`, `-rc`… viram pré-release) e
atualiza a landing (`landing/`, publicada no GitHub Pages por `landing.yml`).

## Gates

| | |
|---|---|
| testes | `npm test` |
| lint | `npm run lint` |
| tipos | `npm run typecheck` |
| build | `npx expo export --platform android` |

## Estrutura

```
src/app/            telas (Expo Router) e api/reminder+api.ts (servidor da IA)
src/components/     identidade visual, board infinito, editor de lembrete
src/store/          estado persistido (zustand + AsyncStorage)
src/lib/            notificações, IA, widget, modelos puros testados
src/widgets/        widget da nota (SwiftUI no iOS, Jetpack Compose no Android)
src/theme/          paleta, fontes (Fraunces + Manrope) e tema
scripts/make-icons.py  gera ícone e splash
```

A esteira multiagente (AI Squad) que opera este repositório está em
`.specs/agent-workflow/`; veja `AGENTS.md`.
