// Ativa o modo de teste: escreve Test_mode.js com ANFIBALE = true.
"use strict";

const fs = require("fs");

// Caminhos completos (sem depender de __dirname ou caminhos relativos).
const ANFIBALE_DIR = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale";
const TEST_MODE_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js";

function writeTestModeFile() {
  const content = [
    "// Ficheiro gerado automaticamente por Turn_on_test_mode.js (ANFIBALE = true).",
    "// Não editar à mão, pois será sobrescrito na próxima troca de modo.",
    '"use strict";',
    "",
    "const ANFIBALE = true;",
    "",
    "if (require.main === module) {",
    '  console.log("true");',
    "  process.exit(0);",
    "}",
    "",
    "module.exports = { ANFIBALE };",
    ""
  ].join("\n");

  fs.writeFileSync(TEST_MODE_PATH, content, "utf8");
}

function main() {
  writeTestModeFile();
  console.log("Modo Teste - Ativado (ANFIBALE = true)");
}

main();