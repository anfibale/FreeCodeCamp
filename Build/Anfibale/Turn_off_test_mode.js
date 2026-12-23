// Desativa o modo de teste:
// 1. Escreve o Test_mode.js com ANFIBALE = false
// 2. Repõe os backups de segurança criados pelo Turn_on_test_mode.js e apaga-os no fim
"use strict";

const fs = require("fs");

// Caminhos completos (sem depender de __dirname ou caminhos relativos).
const ANFIBALE_DIR = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale";
const TEST_MODE_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js";
const SCRIPT_TEST_OFF_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/script_test_off";
let SCRIPT_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/script.js";

// Passo 1: Escreve o Test_mode.js com ANFIBALE = false, saída CLI e exportação.
function writeTestModeFile() {
  const content = [
    "// Ficheiro gerado automaticamente por Turn_off_test_mode.js (ANFIBALE = false).",
    "// Não editar à mão, pois será sobrescrito na próxima troca de modo.",
    '"use strict";',
    "",
    "const ANFIBALE = false;",
    "",
    "if (require.main === module) {",
    '  console.log("false");',
    "  process.exit(1);",
    "}",
    "",
    "module.exports = { ANFIBALE };",
    ""
  ].join("\n");

  fs.writeFileSync(TEST_MODE_PATH, content, "utf8");
}

// Passo 2: Repõe os backups de segurança criados pelo Turn_on_test_mode.js
// e apaga os ficheiros de backup no fim.
function restoreAndRemoveBackups() {
  const backups = [
    { backup: SCRIPT_TEST_OFF_PATH, target: SCRIPT_PATH }
  ];

  for (const { backup, target } of backups) {
    if (!fs.existsSync(backup)) {
      console.warn(`Aviso: backup não encontrado em ${backup}`);
      continue;
    }

    fs.copyFileSync(backup, target);
    fs.unlinkSync(backup);
  }
}

function main() {
  // Step 1: escreve Test_mode.js com ANFIBALE = false
  writeTestModeFile();

  // Step 2: repõe o(s) backup(s) de segurança e remove os ficheiros de backup
  restoreAndRemoveBackups();

  console.log("Modo Teste - Desativado (ANFIBALE = false)");
}

main();