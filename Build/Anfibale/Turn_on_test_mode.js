// Ativa o modo de teste para Certifications (0..6) e Legacy Certifications (1..17):
// Passo 1 - Cria `script_backup.js` na mesma pasta de cada `script.js` alvo
// Passo 2 - Injeta (ou atualiza) o bloco `ANFIBALE = true` + código de teste no fim de cada alvo
// Passo 3 - Limpa e escreve `Test_mode.js` com `ANFIBALE = true`
"use strict";

const fs = require("fs");
const path = require("path");

// Pasta e ficheiro de estado global do modo de teste.
const ANFIBALE_DIR = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale";
const TEST_MODE_PATH = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/Test_mode.js";

// Ficheiros `script.js` originais (raiz e certificações 1..6).
const SCRIPT_JS_0 = "C:/Users/Andre/Documents/FreeCodeCamp/script.js";
const SCRIPT_JS_1 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/1_Responsive Web Design/script.js";
const SCRIPT_JS_2 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/2_JavaScript/script.js";
const SCRIPT_JS_3 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/3_Front-End Development Libraries/script.js";
const SCRIPT_JS_4 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/4_Python/script.js";
const SCRIPT_JS_5 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/5_Relational Database/script.js";
const SCRIPT_JS_6 = "C:/Users/Andre/Documents/FreeCodeCamp/Certifications/6_Back-End Development and APIs/script.js";

// Scripts de teste correspondentes a cada índice de Certifications (0..6).
const SCRIPT_FOR_TEST_0 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/0_FreeCodeCamp.js";
const SCRIPT_FOR_TEST_1 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/1_Responsive Web Design.js";
const SCRIPT_FOR_TEST_2 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/2_JavaScript.js";
const SCRIPT_FOR_TEST_3 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/3_Front-End Development Libraries.js";
const SCRIPT_FOR_TEST_4 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/4_Python.js";
const SCRIPT_FOR_TEST_5 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/5_Relational Database.js";
const SCRIPT_FOR_TEST_6 = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/6_Back-End Development and APIs.js";

const CERT_TARGETS = [
  SCRIPT_JS_0,
  SCRIPT_JS_1,
  SCRIPT_JS_2,
  SCRIPT_JS_3,
  SCRIPT_JS_4,
  SCRIPT_JS_5,
  SCRIPT_JS_6
];

const CERT_TEST_SCRIPTS = [
  SCRIPT_FOR_TEST_0,
  SCRIPT_FOR_TEST_1,
  SCRIPT_FOR_TEST_2,
  SCRIPT_FOR_TEST_3,
  SCRIPT_FOR_TEST_4,
  SCRIPT_FOR_TEST_5,
  SCRIPT_FOR_TEST_6
];

// Ficheiros `script.js` originais (Legacy Certifications 1..17).
const SCRIPT_Leg_1 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/1_Responsive Web Design V8/script.js";
const SCRIPT_Leg_2 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/2_JavaScript Algorithms and Data Structures V7/script.js";
const SCRIPT_Leg_3 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/3_Front-End Development Libraries V8/script.js";
const SCRIPT_Leg_4 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/4_Data Visualisation V8/script.js";
const SCRIPT_Leg_5 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/5_Back-End Development and APIs/script.js";
const SCRIPT_Leg_6 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/6_Information Security and Quality Assurance/script.js";
const SCRIPT_Leg_7 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/7_Front-End/script.js";
const SCRIPT_Leg_8 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/8_JavaScript Algorithms and Data Structures V8/script.js";
const SCRIPT_Leg_9 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/9_Back-End/script.js";
const SCRIPT_Leg_10 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/10_Legacy Data Visualization/script.js";
const SCRIPT_Leg_11 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/11_Relational Database V8/script.js";
const SCRIPT_Leg_12 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/12_Quality Assurance/script.js";
const SCRIPT_Leg_13 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/13_Scientific Computing with Python/script.js";
const SCRIPT_Leg_14 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/14_Data Analysis with Python/script.js";
const SCRIPT_Leg_15 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/15_Information Security/script.js";
const SCRIPT_Leg_16 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/16_Machine Learning with Python/script.js";
const SCRIPT_Leg_17 = "C:/Users/Andre/Documents/FreeCodeCamp/Legacy Certifications/17_College Algebra with Python/script.js";

const LEGACY_TARGETS = [
  SCRIPT_Leg_1,
  SCRIPT_Leg_2,
  SCRIPT_Leg_3,
  SCRIPT_Leg_4,
  SCRIPT_Leg_5,
  SCRIPT_Leg_6,
  SCRIPT_Leg_7,
  SCRIPT_Leg_8,
  SCRIPT_Leg_9,
  SCRIPT_Leg_10,
  SCRIPT_Leg_11,
  SCRIPT_Leg_12,
  SCRIPT_Leg_13,
  SCRIPT_Leg_14,
  SCRIPT_Leg_15,
  SCRIPT_Leg_16,
  SCRIPT_Leg_17
];

// Script de teste comum a todas as certificações legadas.
const LEGACY_TEST_SCRIPT = "C:/Users/Andre/Documents/FreeCodeCamp/Build/Anfibale/7_Legacy.js";

// Marcadores usados para substituir o bloco de teste em reexecuções sem duplicar código.
const START_MARKER = "// >>> ANFIBALE_TEST_MODE_START <<<";
const END_MARKER = "// >>> ANFIBALE_TEST_MODE_END <<<";

// Devolve o caminho do backup (`script_backup.js`) na mesma pasta do script alvo.
function getBackupPath(targetPath) {
  return path.join(path.dirname(targetPath), "script_backup.js");
}

// Passo 1: Faz cópia de segurança de cada `script.js` antes de injetar código de teste.
function backupScriptJsFiles(targets, label) {
  for (let i = 0; i < targets.length; i++) {
    const targetPath = targets[i];

    if (!fs.existsSync(targetPath)) {
      console.warn(`Aviso [${label}]: script.js não encontrado em ${targetPath}`);
      continue;
    }

    const backupPath = getBackupPath(targetPath);
    fs.copyFileSync(targetPath, backupPath);
    console.log(`[${label}] Backup criado: ${backupPath}`);
  }
}

// Constrói o bloco injetado a partir de um ficheiro de teste.
function buildTestBlock(testCode) {
  return [
    START_MARKER,
    "const ANFIBALE = true;",
    testCode,
    END_MARKER
  ].join("\n");
}

// Aplica ou atualiza o bloco de teste num único `script.js`.
function injectSingleTarget(targetPath, block, pattern, label) {
  if (!fs.existsSync(targetPath)) {
    console.warn(`Aviso [${label}]: script.js não encontrado em ${targetPath}`);
    return;
  }

  const original = fs.readFileSync(targetPath, "utf8");
  const hadBlock = original.includes(START_MARKER) && original.includes(END_MARKER);
  const updated = hadBlock
    ? original.replace(pattern, block)
    : `${original}\n${block}\n`;

  fs.writeFileSync(targetPath, updated, "utf8");
  console.log(`[${label}] ${hadBlock ? "Atualizado" : "Injetado"}: ${targetPath}`);
}

// Passo 2A: Injeta os scripts de teste individuais de Certifications (0..6).
function injectCertificationTestScripts(targets, testScripts) {
  const pattern = new RegExp(`${START_MARKER}[\\s\\S]*?${END_MARKER}`, "m");

  for (let i = 0; i < targets.length; i++) {
    const testScriptPath = testScripts[i];

    if (!testScriptPath || !fs.existsSync(testScriptPath)) {
      console.warn(`Aviso [Certifications]: script de teste não encontrado em ${testScriptPath}`);
      continue;
    }

    const block = buildTestBlock(fs.readFileSync(testScriptPath, "utf8"));
    injectSingleTarget(targets[i], block, pattern, "Certifications");
  }
}

// Passo 2B: Injeta o script de teste comum em todas as Legacy Certifications (1..17).
function injectLegacyTestScripts(targets, testScriptPath) {
  if (!testScriptPath || !fs.existsSync(testScriptPath)) {
    console.warn(`Aviso [Legacy]: script de teste não encontrado em ${testScriptPath}`);
    return;
  }

  const pattern = new RegExp(`${START_MARKER}[\\s\\S]*?${END_MARKER}`, "m");
  const block = buildTestBlock(fs.readFileSync(testScriptPath, "utf8"));

  for (let i = 0; i < targets.length; i++) {
    injectSingleTarget(targets[i], block, pattern, "Legacy");
  }
}

// Passo 3: Limpa e escreve `Test_mode.js` com `ANFIBALE = true` e saída CLI/CommonJS.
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

  fs.mkdirSync(ANFIBALE_DIR, { recursive: true });
  fs.writeFileSync(TEST_MODE_PATH, "", "utf8");
  fs.writeFileSync(TEST_MODE_PATH, content, "utf8");
  console.log(`Test_mode.js com ANFIBALE = true (${TEST_MODE_PATH})`);
}

// Executa os 3 passos em Certifications e em Legacy Certifications.
function main() {
  backupScriptJsFiles(CERT_TARGETS, "Certifications");
  backupScriptJsFiles(LEGACY_TARGETS, "Legacy");

  injectCertificationTestScripts(CERT_TARGETS, CERT_TEST_SCRIPTS);
  injectLegacyTestScripts(LEGACY_TARGETS, LEGACY_TEST_SCRIPT);

  writeTestModeFile();
  console.log("Modo Teste - Ativado (ANFIBALE = true) [Certifications + Legacy]");
}

main();