const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = __dirname;
const ROOTS = [
  { baseFolder: "Certifications", categoryId: "certifications" },
  { baseFolder: "Legacy Certifications", categoryId: "legacy" }
];

function extractArrayFromScript(filePath) {
  const code = fs.readFileSync(filePath, "utf8");
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: filePath });

  const arrays = Object.values(sandbox).filter(Array.isArray);
  if (arrays.length !== 1) {
    throw new Error(`Array ambíguo ou ausente em ${filePath}`);
  }
  return arrays[0];
}

function walk(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, results);
    } else if (entry.name === "projects-data.js") {
      results.push(full);
    }
  }
  return results;
}

const merged = [];

for (const { baseFolder, categoryId } of ROOTS) {
  const baseDir = path.join(ROOT, baseFolder);
  const files = walk(baseDir).sort();

  for (const file of files) {
    const relDir = path.relative(ROOT, path.dirname(file)).replace(/\\/g, "/");
    const parts = relDir.split("/");
    const certFolder = parts.slice(0, 2).join("/"); // ex.: Certifications/1_Responsive Web Design
    const certTitle = (parts[1] || "").replace(/^\d+_\s*/, "");

    let records = [];
    try {
      records = extractArrayFromScript(file);
    } catch (err) {
      console.error(`Aviso em ${file}: ${err.message}`);
      continue;
    }

    for (const p of records) {
      const projectPath = p.path || p.folder;
      merged.push({
        ...p,
        categoryId,
        category: p.category || certTitle,
        certification: p.certification || certTitle,
        sourceFolder: p.sourceFolder || certFolder,
        path: projectPath
          ? (projectPath.includes("/") ? projectPath : `${relDir}/${projectPath}`)
          : relDir
      });
    }
  }
}

const output = `window.ALL_PROJECTS_DATA = ${JSON.stringify(merged, null, 2)};\n`;
fs.writeFileSync(path.join(ROOT, "projects-data.js"), output, "utf8");
console.log(`Escritos ${merged.length} registos em projects-data.js`);