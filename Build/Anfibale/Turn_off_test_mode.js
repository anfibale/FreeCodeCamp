// Desativa o modo de teste: escreve Test_mode.js com ANFIBALE = false.
"use strict";

const fs = require("fs");

// Caminhos completos (sem depender de __dirname ou caminhos relativos).
const ANFIBALE_DIR = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale";
const TEST_MODE_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js";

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

function main() {
  writeTestModeFile();
  console.log("Modo Teste - Desativado (ANFIBALE = false)");
}

main();