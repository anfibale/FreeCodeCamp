#!/usr/bin/env bash
# Falha imediatamente em erros, variáveis não definidas e falhas em pipes.
set -euo pipefail

# Caminhos dos scripts Node.js (estilo direto, com barras normais para o Git Bash).
# >>> ALTERAR QUANDO MOVERES O FICHEIRO PARA C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale <<<
# Confirma apenas se o nome da pasta ou dos ficheiros mudou após mover o .sh.
TURN_ON_JS="C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Turn_on_test_mode.js"
TURN_OFF_JS="C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Turn_off_test_mode.js"
TEST_MODE_JS="C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js"

# Valida se ANFIBALE está true (exit 0) ou false (exit 1) lendo o Test_mode.js.
is_test_mode_active() {
  if [[ ! -f "$TEST_MODE_JS" ]]; then
    return 1
  fi

  local status=0
  node -e '
    const mod = require(process.argv[1]);
    if (typeof mod.ANFIBALE !== "boolean") process.exit(2);
    process.exit(mod.ANFIBALE ? 0 : 1);
  ' "$TEST_MODE_JS" || status=$?

  if [[ "$status" -eq 0 ]]; then
    return 0
  elif [[ "$status" -eq 1 ]]; then
    return 1
  else
    echo "Erro: ANFIBALE inválido ou ausente em $TEST_MODE_JS" >&2
    exit "$status"
  fi
}

# Primeiro argumento recebido na linha de comandos ("on" ou "off").
MODE="${1:-}"

case "$MODE" in
  on)
    node "$TURN_ON_JS"
    ;;
  off)
    node "$TURN_OFF_JS"
    ;;
  *)
    # Sem argumentos ou argumento inválido: verifica o estado atual no Test_mode.js.
    if is_test_mode_active; then
      node "$TURN_OFF_JS"
    else
      printf "Argumentos inválidos ou em falta\nModo Teste - Desativado (ANFIBALE = false)\n" >&2
      exit 1
    fi
    ;;
esac