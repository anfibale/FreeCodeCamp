// Ativa o modo de teste e coordena a sincronização entre os ficheiros do projeto:
// 1. Faz cópia de segurança de script.js para script_test_off (se existir)
// 2. Injeta o conteúdo de FreeCodeCamp.js (com ANFIBALE = true) no script.js
// 3. Garante/atualiza o Turn_off_test_mode.js para também escrever ANFIBALE = false no script.js
// 4. Gera/sobrescreve o Test_mode.js com ANFIBALE = true
"use strict";

const fs = require("fs");

// Caminhos completos (sem depender de __dirname ou caminhos relativos).
const ANFIBALE_DIR = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale";
const FREE_CODE_CAMP_JS_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/FreeCodeCamp.js";
const TEST_MODE_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js";
const TURN_OFF_JS_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Turn_off_test_mode.js";
let SCRIPT_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/script.js";
const SCRIPT_TEST_OFF_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/script_test_off";

const START_MARKER = "// >>> ANFIBALE_TEST_MODE_START <<<";
const END_MARKER = "// >>> ANFIBALE_TEST_MODE_END <<<";

// Passo 1: Cria uma cópia de segurança do script.js antes de qualquer alteração,
// preservando o estado original em script_test_off.
function backupScriptJs() {
  if (!fs.existsSync(SCRIPT_PATH)) {
    console.warn(`Aviso: script.js não encontrado em ${SCRIPT_PATH}`);
    return;
  }

  fs.copyFileSync(SCRIPT_PATH, SCRIPT_TEST_OFF_PATH);
}

// Passo 2: Lê o ficheiro auxiliar FreeCodeCamp.js e acrescenta (ou substitui, se já existir)
// o bloco delimitado pelos marcadores em SCRIPT_PATH sem duplicar linhas.
function appendTestModeCodeToScriptJs() {
  if (!fs.existsSync(SCRIPT_PATH)) {
    console.warn(`Aviso: script.js não encontrado em ${SCRIPT_PATH}`);
    return;
  }

  if (!fs.existsSync(FREE_CODE_CAMP_JS_PATH)) {
    console.warn(`Aviso: FreeCodeCamp.js não encontrado em ${FREE_CODE_CAMP_JS_PATH}`);
    return;
  }

  const original = fs.readFileSync(SCRIPT_PATH, "utf8");
  const injectedContent = fs.readFileSync(FREE_CODE_CAMP_JS_PATH, "utf8").trimEnd();
  const testModeBody = `const ANFIBALE = true;\n\n\n${injectedContent}`;
  const block = `${START_MARKER}\n${testModeBody}\n${END_MARKER}`;

  if (original.includes(START_MARKER) && original.includes(END_MARKER)) {
    const pattern = new RegExp(`${START_MARKER}[\\s\\S]*?${END_MARKER}`, "m");
    const updated = original.replace(pattern, () => block);
    fs.writeFileSync(SCRIPT_PATH, updated, "utf8");
    return;
  }

  fs.writeFileSync(SCRIPT_PATH, `${original}\n${block}\n`, "utf8");
}

// Passo 3: Atualiza o Turn_off_test_mode.js para incluir a escrita/sincronização
// do bloco ANFIBALE = false no script.js (mantendo o fluxo simétrico ao desligar).
function syncTurnOffScript() {
  if (!fs.existsSync(TURN_OFF_JS_PATH)) {
    console.warn(`Aviso: Turn_off_test_mode.js não encontrado em ${TURN_OFF_JS_PATH}`);
    return;
  }

  const turnOffContent = fs.readFileSync(TURN_OFF_JS_PATH, "utf8");
  const syncMarker = "// SYNC_SCRIPT_JS_OFF";

  if (turnOffContent.includes(syncMarker)) {
    return;
  }

  const helperBlock = [
    "",
    syncMarker,
    "function appendOffModeCodeToScriptJs() {",
    `  if (!fs.existsSync("${SCRIPT_PATH}")) return;`,
    `  const original = fs.readFileSync("${SCRIPT_PATH}", "utf8");`,
    `  const block = "${START_MARKER}\\nconst ANFIBALE = false;\\n${END_MARKER}";`,
    `  if (original.includes("${START_MARKER}") && original.includes("${END_MARKER}")) {`,
    `    const pattern = new RegExp("${START_MARKER}[\\\\s\\\\S]*?${END_MARKER}", "m");`,
    `    fs.writeFileSync("${SCRIPT_PATH}", original.replace(pattern, block), "utf8");`,
    "    return;",
    "  }",
    `  fs.writeFileSync("${SCRIPT_PATH}", original + "\\n" + block + "\\n", "utf8");`,
    "}",
    ""
  ].join("\n");

  const updated = turnOffContent.includes("function main()")
    ? turnOffContent.replace("function main()", `${helperBlock}function main()`)
    : `${turnOffContent}\n${helperBlock}`;

  fs.writeFileSync(TURN_OFF_JS_PATH, updated, "utf8");
}

// Passo 4: Escreve o Test_mode.js final com ANFIBALE = true, o bloco CLI de saída
// e a exportação CommonJS para leitura por outros scripts.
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

// Executa os 4 passos pela ordem definida.
function main() {
  // Step 1: backup de segurança do script.js
  backupScriptJs();

  // Step 2: injeção/atualização do modo de teste no script.js a partir de FreeCodeCamp.js
  appendTestModeCodeToScriptJs();

  // Step 3: alinhamento do Turn_off_test_mode.js para escrever ANFIBALE = false no script.js
  //syncTurnOffScript();

  // Step 4: geração do Test_mode.js com ANFIBALE = true
  writeTestModeFile();

  console.log("Modo Teste - Ativado (ANFIBALE = true)");
}

main();