// Desativa o modo de teste para Certifications (0..6) e Legacy Certifications (1..17):
// Passo 1 - Limpa e escreve `Test_mode.js` com `ANFIBALE = false`
// Passo 2 - Repõe cada `script_backup.js` sobre o respetivo `script.js` alvo e apaga o backup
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

const CERT_TARGETS = [
  SCRIPT_JS_0,
  SCRIPT_JS_1,
  SCRIPT_JS_2,
  SCRIPT_JS_3,
  SCRIPT_JS_4,
  SCRIPT_JS_5,
  SCRIPT_JS_6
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

// Marcadores usados no script de ativação caso seja necessário limpar um bloco residual.
const START_MARKER = "// >>> ANFIBALE_TEST_MODE_START <<<";
const END_MARKER = "// >>> ANFIBALE_TEST_MODE_END <<<";

// Devolve o caminho do backup (`script_backup.js`) na mesma pasta do script alvo.
function getBackupPath(targetPath) {
  return path.join(path.dirname(targetPath), "script_backup.js");
}

// Passo 1: Limpa e escreve `Test_mode.js` com `ANFIBALE = false` e saída CLI/CommonJS.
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

  fs.mkdirSync(ANFIBALE_DIR, { recursive: true });
  fs.writeFileSync(TEST_MODE_PATH, "", "utf8");
  fs.writeFileSync(TEST_MODE_PATH, content, "utf8");

  // Confirmação explícita no fim do Passo 1.
  console.log("Test_mode.js com ANFIBALE = false");
}

// Remove o bloco injetado caso um ficheiro tenha ficado sem backup correspondente.
function stripInjectedBlockIfPresent(targetPath) {
  if (!fs.existsSync(targetPath)) return;

  const original = fs.readFileSync(targetPath, "utf8");
  if (!original.includes(START_MARKER) || !original.includes(END_MARKER)) return;

  const pattern = new RegExp(`\\n?${START_MARKER}[\\s\\S]*?${END_MARKER}\\n?`, "m");
  const cleaned = original.replace(pattern, "\n").trimStart();
  fs.writeFileSync(targetPath, cleaned, "utf8");
}

// Passo 2: Repõe cada `script_backup.js` no respetivo `script.js` e remove o backup.
function restoreAndRemoveBackups(targets, label) {
  for (let i = 0; i < targets.length; i++) {
    const targetPath = targets[i];
    const backupPath = getBackupPath(targetPath);

    if (!fs.existsSync(backupPath)) {
      console.warn(`Aviso [${label}]: backup não encontrado em ${backupPath}`);
      // Garante limpeza do marcador mesmo sem backup para evitar ficar com código de teste ativo.
      stripInjectedBlockIfPresent(targetPath);
      continue;
    }

    // Repõe o original e regista o caminho na consola.
    fs.copyFileSync(backupPath, targetPath);
    console.log(`${targetPath} reposto`);

    // Elimina o backup e regista o caminho eliminado na consola.
    fs.unlinkSync(backupPath);
    console.log(`Eliminado: ${backupPath}`);
  }
}

// Executa os 2 passos em Certifications e em Legacy Certifications.
function main() {
  writeTestModeFile();

  restoreAndRemoveBackups(CERT_TARGETS, "Certifications");
  restoreAndRemoveBackups(LEGACY_TARGETS, "Legacy");

  console.log("Modo Teste - Desativado (ANFIBALE = false) [Certifications + Legacy]");
}

main();