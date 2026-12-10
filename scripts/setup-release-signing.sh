#!/usr/bin/env bash
# Cria a keystore de release do nix e cadastra os secrets usados por
# .github/workflows/release-apk.yml. Rode uma única vez.
#
#   bash scripts/setup-release-signing.sh [dono/repo]
#
# IMPORTANTE: guarde a keystore e as senhas num lugar seguro (gerenciador de senhas).
# Se perder, quem já instalou o app não consegue atualizar — terá que desinstalar.
set -euo pipefail

REPO="${1:-qzsousa/Nix}"
DIR="${NIX_KEYSTORE_DIR:-$HOME/.nix-release}"
KS="$DIR/nix-release.jks"
ALIAS="nix"

command -v keytool >/dev/null || { echo "keytool não encontrado (instale um JDK)"; exit 1; }
command -v gh >/dev/null || { echo "gh não encontrado"; exit 1; }
gh repo view "$REPO" >/dev/null || { echo "Sem acesso ao repositório $REPO"; exit 1; }

mkdir -p "$DIR"
if [ -f "$KS" ]; then
  echo "Já existe $KS — reutilizando (informe a senha dela)."
  read -r -s -p "Senha da keystore: " PASS; echo
else
  PASS="$(head -c 32 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 28)"
  keytool -genkeypair -v -keystore "$KS" -storetype PKCS12 \
    -alias "$ALIAS" -keyalg RSA -keysize 4096 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" \
    -dname "CN=nix, O=nix, C=BR" >/dev/null
  printf 'keystore: %s\nalias: %s\nsenha: %s\n' "$KS" "$ALIAS" "$PASS" > "$DIR/LEIA-ME-senhas.txt"
  chmod 600 "$DIR/LEIA-ME-senhas.txt" 2>/dev/null || true
  echo "Keystore criada em $KS"
fi

# PKCS12 usa a mesma senha para a keystore e para a chave
base64 < "$KS" | tr -d '\n' | gh secret set ANDROID_KEYSTORE_BASE64 -R "$REPO"
printf '%s' "$PASS"  | gh secret set ANDROID_KEYSTORE_PASSWORD -R "$REPO"
printf '%s' "$PASS"  | gh secret set ANDROID_KEY_PASSWORD -R "$REPO"
printf '%s' "$ALIAS" | gh secret set ANDROID_KEY_ALIAS -R "$REPO"

echo
echo "Secrets cadastrados em $REPO."
echo "Faça backup de $DIR (keystore + LEIA-ME-senhas.txt) agora."
