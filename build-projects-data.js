const fs = require("fs");
const path = require("path");
const vm = require("vm");

// ============================================================================
// CONFIGURAÇÃO DE CAMINHOS (origem e destino)
// ============================================================================
const ROOT = "C:\\Users\\Andre\\Documents\\FreeCodeCamp";
const CERT_ROOT = path.join(ROOT, "Certifications");         // Origem: pastas 1_..6_
const LEGACY_ROOT = path.join(ROOT, "Legacy Certifications"); // Origem: pastas 1_..17_
const OUTPUT_FILE = path.join(ROOT, "projects-data.js");      // Destino único gerado

// Executa o `projects-data.js` de topo num sandbox isolado e devolve o array de projetos.
function readProjects(filePath) {
  const ctx = {};
  ctx.window = ctx.globalThis = ctx.self = ctx;
  vm.runInContext(fs.readFileSync(filePath, "utf8"), vm.createContext(ctx), { filename: filePath });

  const list = ctx.ALL_PROJECTS_DATA ?? ctx.PROJECTS_DATA ?? Object.values(ctx).find(Array.isArray) ?? [];
  return Array.isArray(list) ? list.filter((p) => p && typeof p === "object") : [];
}

// Calcula métricas estritas a partir de `kind` e `wip` (sem heurísticas por texto).
function summarize(records, { includeKinds = false } = {}) {
  let workshops = 0, labs = 0, completed = 0, inProgress = 0, strictWip = true;

  for (const p of records) {
    if (p.kind === "workshop") workshops++;
    else if (p.kind === "lab") labs++;

    if (p.wip === false) completed++;
    else if (p.wip === true) inProgress++;
    else strictWip = false;
  }

  const base = {
    total: records.length,
    ...(includeKinds ? { workshops, labs } : {}),
    completed,
    inProgress,
    ...(includeKinds ? { hasKinds: workshops + labs > 0 } : {}),
    isComplete: records.length > 0 && strictWip && completed === records.length
  };

  return base;
}

// Percorre pastas numeradas (1..max) e lê apenas o `projects-data.js` de topo de cada uma.
function collectByRange(rootDir, max, prefix, options) {
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  const result = {};

  for (let n = 1; n <= max; n++) {
    const dir = entries.find((d) => d.isDirectory() && new RegExp(`^${n}_`).test(d.name));
    if (!dir) continue;

    const topFile = path.join(rootDir, dir.name, "projects-data.js");
    let records = [];

    if (fs.existsSync(topFile)) {
      try {
        records = readProjects(topFile);
      } catch (err) {
        console.warn(`Aviso em ${topFile}: ${err.message}`);
      }
    }

    result[`${prefix}${dir.name}`] = summarize(records, options);
  }

  return result;
}

function buildAll() {
  // 1) Gera `window.Certifications` a partir de `Certifications\<1..6>\projects-data.js`
  const certifications = collectByRange(CERT_ROOT, 6, "Certifications/", { includeKinds: true });

  // 2) Gera `window.Legacy` a partir de `Legacy Certifications\<1..17>\projects-data.js`
  const legacy = collectByRange(LEGACY_ROOT, 17, "Legacy Certifications\\", { includeKinds: false });

  // 3) Escreve ambos no destino único `projects-data.js`, com 5 linhas entre o fecho de um e o início do outro
  const content = [
    "// Gerado automaticamente por build-projects-data.js (não editar à mão).",
    `window.Certifications = ${JSON.stringify(certifications, null, 2)};`,
    "", "", "", "", // 4 linhas vazias + quebra do bloco = 5 linhas após o fecho de window.Certifications
    `window.Legacy = ${JSON.stringify(legacy, null, 2)};`,
    ""
  ].join("\n");

  fs.writeFileSync(OUTPUT_FILE, content, "utf8");
  console.log(
    `OK -> ${OUTPUT_FILE} (${Object.keys(certifications).length} certificados, ${Object.keys(legacy).length} legacys)`
  );
}

buildAll();