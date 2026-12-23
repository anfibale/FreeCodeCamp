// ==========================================================================
// build-all-projects-data.js (Node.js)
// Localização esperada: Build_Data/build-all-projects-data.js
// Gera: Data/all-projects-data.js
//
// - Descobre as pastas dinamicamente no disco (sem ler projects-data.js da raiz).
// - Em `Certifications`, procura `projects-data.js` apenas até ao nível 1
//   (`Certifications/<pasta>/projects-data.js`).
// - Em `Legacy Certifications`, procura `projects-data.js` em todos os níveis.
// - Gera apenas `window.ALL_Data` com `CERTIFICATIONS_ALL_PROJECTS_DATA` e
//   `LEGACY_ALL_PROJECTS_DATA` (separados por 5 linhas em branco).
//
// Estrutura de cada projeto gerado automaticamente em `all-projects-data.js`:
// "title", "category", "section", "folder", "trackOrder", "track",
// "moduleOrder", "module", "order", "kind", "wip", "fullPath", "href"
// ==========================================================================
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

// Raiz do projeto (`FreeCodeCamp/`) e destino único do ficheiro gerado.
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_FILE = path.join(ROOT_DIR, "Data", "all-projects-data.js");

function normalizeKey(value) {
  return String(value || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
}

function encodePath(value) {
  return String(value || "")
    .split("/")
    .map(encodeURIComponent)
    .join("/");
}

function cleanLabel(value) {
  return String(value || "").replace(/^\d+_\s*/, "");
}

function extractLeadingNumber(name) {
  const match = String(name || "").match(/^(\d+)_/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

function parseOrderNumber(value, fallbackName) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) return Number(value.trim());
  const num = extractLeadingNumber(fallbackName);
  return Number.isFinite(num) ? num : null;
}

function compareFoldersNumerically(a, b) {
  const numA = extractLeadingNumber(a);
  const numB = extractLeadingNumber(b);
  if (numA !== numB) return numA - numB;
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

// Determina a categoria de topo com base no `fullPath` do projeto.
function resolveCategoryFromFullPath(fullPath, fallbackBaseDir) {
  const source = normalizeKey(fullPath || fallbackBaseDir);
  if (/^Legacy(?:\s+Certifications)?(\/|$)/i.test(source)) return "Legacy";
  return "Certifications";
}

// Executa um ficheiro de dados de browser numa sandbox isolada (sem `window` global).
// Converte declarações `const`/`let` de topo para `var` de forma segura fora de strings/comentários
// para que continuem acessíveis na sandbox quando o ficheiro não atribui a `window`.
function prepareSandboxCode(code) {
  return code.replace(
    /(^|\n)([ \t]*)(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=/g,
    "$1$2var $3 ="
  );
}

function runDataScriptInSandbox(filePath) {
  const rawCode = fs.readFileSync(filePath, "utf8");
  const code = prepareSandboxCode(rawCode);
  const exportsObj = {};
  const sandbox = {
    console,
    module: { exports: exportsObj },
    exports: exportsObj
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;

  const context = vm.createContext(sandbox);
  vm.runInContext(code, context, { filename: filePath });
  return context;
}

// Lê subpastas de uma secção no disco, ordenadas numericamente pelo prefixo `N_`.
function getFoldersFromDisk(subDirName) {
  const dirPath = path.join(ROOT_DIR, subDirName);
  if (!fs.existsSync(dirPath)) {
    console.warn(`Aviso: pasta não encontrada (${dirPath}).`);
    return [];
  }

  return fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort(compareFoldersNumerically);
}

// Extrai o array de projetos independentemente do nome global usado no ficheiro.
function extractArrayFromSandbox(sandbox) {
  const directCandidates = [
    sandbox.ALL_Data?.CERTIFICATIONS_ALL_PROJECTS_DATA,
    sandbox.ALL_Data?.LEGACY_ALL_PROJECTS_DATA,
    sandbox.ALL_PROJECTS_DATA,
    sandbox.CERTIFICATIONS_ALL_PROJECTS_DATA,
    sandbox.LEGACY_ALL_PROJECTS_DATA,
    sandbox.LEGACY_PROJECTS,
    sandbox.FCC_LEGACY_PROJECTS,
    sandbox.PROJECTS_DATA,
    sandbox.module?.exports
  ];

  for (const candidate of directCandidates) {
    if (Array.isArray(candidate)) return candidate;
  }

  for (const [key, val] of Object.entries(sandbox)) {
    if (/^(?:FCC_)?(?:CERT|LEGACY)(?:_\d+)?_PROJECTS(?:_DATA)?$/i.test(key) && Array.isArray(val)) {
      return val;
    }
  }

  // Fallback para dicionários/objetos que contenham arrays de projetos.
  for (const val of Object.values(sandbox)) {
    if (Array.isArray(val) && val.some((item) => item && typeof item === "object")) {
      return val;
    }
  }

  return [];
}

// Procura `projects-data.js` em níveis abaixo de `baseDir` até `maxDepth`
// (`depth = 1` corresponde a `<Base>/<Pasta>/projects-data.js`).
function collectProjectDataFiles(
  baseDir,
  currentDir = baseDir,
  depth = 0,
  found = [],
  maxDepth = Number.POSITIVE_INFINITY
) {
  if (!fs.existsSync(currentDir)) return found;

  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      if (depth + 1 <= maxDepth) {
        collectProjectDataFiles(baseDir, fullPath, depth + 1, found, maxDepth);
      }
    } else if (entry.isFile() && entry.name === "projects-data.js" && depth >= 1) {
      found.push(fullPath);
    }
  }

  return found;
}

// Formata cada projeto no esquema exato esperado em `window.ALL_Data`.
function normalizeProjectEntry(proj, relFileDir, sectionTitle, baseDirName) {
  const relPath = normalizeKey(proj.path || proj.folder || proj.fullPath || "");
  const fullPath = relPath
    ? relPath.startsWith(`${relFileDir}/`)
      ? relPath
      : `${relFileDir}/${relPath}`
    : "";

  const pathParts = fullPath.split("/").filter(Boolean);
  const folder = pathParts[pathParts.length - 1] || normalizeKey(proj.folder || "");
  const category = resolveCategoryFromFullPath(fullPath, baseDirName);

  // Em projetos Legacy, o título vem sempre do último segmento de `fullPath` sem prefixo `N_`.
  const title =
    category === "Legacy"
      ? cleanLabel(folder || String(proj.title || "").trim())
      : String(proj.title || cleanLabel(folder)).trim();

  if (!title || !fullPath) return null;

  // Estrutura esperada de pastas: <Root>/<Section>/<Track>/<Module>/<Project>
  const inferredTrack = pathParts[2] || "";
  const inferredModule = cleanLabel(pathParts[3] || "");

  const track = String(proj.track || inferredTrack).trim();
  const moduleName = String(proj.module || inferredModule).trim();

  const trackOrder = parseOrderNumber(proj.trackOrder, track);
  const moduleOrder = parseOrderNumber(proj.moduleOrder, moduleName || pathParts[3] || "");
  const order = parseOrderNumber(proj.order, folder);

  const rawKind = String(proj.kind || "").trim().toLowerCase();
  const kind = rawKind || null;

  return {
    title,
    category,
    section: sectionTitle,
    folder,
    trackOrder,
    track,
    moduleOrder,
    module: moduleName,
    order,
    kind,
    wip: Boolean(proj.wip),
    fullPath,
    href: encodePath(`${fullPath}/index.html`)
  };
}

// Recolhe projetos de todos os ficheiros `projects-data.js` encontrados numa árvore.
function collectProjectsFromTree(baseDirName, targetArray, maxDepth = Number.POSITIVE_INFINITY) {
  const baseDir = path.join(ROOT_DIR, baseDirName);
  const dataFiles = collectProjectDataFiles(baseDir, baseDir, 0, [], maxDepth).sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })
  );

  for (const dataFile of dataFiles) {
    const relFileDir = normalizeKey(path.relative(ROOT_DIR, path.dirname(dataFile)));
    const relParts = relFileDir.split("/").filter(Boolean);
    const sectionFolder = relParts[1] || relParts[0] || "";
    const sectionTitle = cleanLabel(sectionFolder);

    try {
      const sandbox = runDataScriptInSandbox(dataFile);
      const list = extractArrayFromSandbox(sandbox);

      if (!Array.isArray(list) || list.length === 0) {
        console.warn(`Aviso: nenhum array de projetos encontrado em ${dataFile}.`);
        continue;
      }

      for (const proj of list) {
        if (!proj || typeof proj !== "object") continue;

        const entry = normalizeProjectEntry(proj, relFileDir, sectionTitle, baseDirName);
        if (entry) targetArray.push(entry);
      }
    } catch (err) {
      console.warn(`Erro ao processar ${dataFile}:`, err.message);
    }
  }
}

// Garante a pasta de destino e limpa/trunca o ficheiro antes de escrever.
function resetOutputFile(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const fd = fs.openSync(filePath, "w");
  try {
    fs.ftruncateSync(fd, 0);
  } finally {
    fs.closeSync(fd);
  }
}

function build() {
  // Garante que as pastas base existem antes da recolha.
  getFoldersFromDisk("Certifications");
  getFoldersFromDisk("Legacy Certifications");

  const certificationsAllProjects = [];
  const legacyAllProjects = [];

  // Projetos individuais: até ao nível 1 em Certifications; recursivo em Legacy Certifications.
  collectProjectsFromTree("Certifications", certificationsAllProjects, 1);
  collectProjectsFromTree("Legacy Certifications", legacyAllProjects);

  resetOutputFile(OUTPUT_FILE);

  const fileContent = [
    "// Gerado automaticamente por Build_Data/build-all-projects-data.js (não editar à mão).",
    "window.ALL_Data = {",
    `  CERTIFICATIONS_ALL_PROJECTS_DATA: ${JSON.stringify(certificationsAllProjects, null, 2)},`,
    "",
    "",
    "",
    "",
    "",
    `  LEGACY_ALL_PROJECTS_DATA: ${JSON.stringify(legacyAllProjects, null, 2)}`,
    "};",
    ""
  ].join("\n");

  fs.writeFileSync(OUTPUT_FILE, fileContent, "utf8");
  console.log(
    `Gerado ${OUTPUT_FILE} (Certifications: ${certificationsAllProjects.length}, Legacy: ${legacyAllProjects.length}).`
  );
}

build();