// INÍCIO: Elementos da página
const codeEditor = document.getElementById("code-editor");
const consoleOutput = document.getElementById("console-output");
const runBtn = document.getElementById("run-btn");
const prevBreakpointBtn = document.getElementById("prev-breakpoint-btn");
const breakpointBtn = document.getElementById("breakpoint-btn");
const clearBtn = document.getElementById("clear-btn");

let debugSession = null;
let breakpointCursor = 0;

codeEditor.readOnly = true;
codeEditor.setAttribute("aria-readonly", "true");
codeEditor.wrap = "soft";
// FIM: Elementos da página

// INÍCIO: Saída da consola
function appendLine(text, isError = false) {
  const line = document.createElement("div");
  line.className = isError ? "console-line error" : "console-line";
  line.textContent = text;
  consoleOutput.appendChild(line);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function formatArg(arg) {
  if (typeof arg === "string") return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

function createConsole() {
  return {
    log: (...args) => appendLine(args.map(formatArg).join(" ")),
    error: (...args) => appendLine(args.map(formatArg).join(" "), true),
    warn: (...args) => appendLine(args.map(formatArg).join(" "))
  };
}
// FIM: Saída da consola

// INÍCIO: Detecção de console.log
function findConsoleLogStarts(code) {
  const starts = [];
  let i = 0;

  while (i < code.length) {
    const char = code[i];
    const next = code[i + 1];

    // Ignora comentários de linha.
    if (char === "/" && next === "/") {
      i += 2;
      while (i < code.length && code[i] !== "\n") i++;
      continue;
    }

    // Ignora comentários de bloco.
    if (char === "/" && next === "*") {
      i += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      continue;
    }

    // Ignora strings e template literals.
    if (char === "'" || char === '"' || char === "`") {
      const quote = char;
      i++;
      while (i < code.length) {
        if (code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // Confirma que console.log é uma chamada válida.
    if (code.startsWith("console.log", i)) {
      const previous = i > 0 ? code[i - 1] : "";
      let openParen = i + "console.log".length;
      while (/\s/.test(code[openParen])) openParen++;

      if (!/[A-Za-z0-9_$]/.test(previous) && code[openParen] === "(") {
        starts.push(i);
        i = openParen + 1;
        continue;
      }
    }

    i++;
  }

  return starts;
}

function findClosingParen(code, openParen) {
  let depth = 0;
  let quote = null;

  for (let i = openParen; i < code.length; i++) {
    const char = code[i];
    const next = code[i + 1];

    if (quote) {
      if (char === "\\") i++;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }

    // Ignora parênteses dentro de comentários de linha.
    if (char === "/" && next === "/") {
      i += 2;
      while (i < code.length && code[i] !== "\n") i++;
      continue;
    }

    // Ignora parênteses dentro de comentários de bloco.
    if (char === "/" && next === "*") {
      i += 2;
      while (i < code.length && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i++;
      continue;
    }

    if (char === "(") depth++;
    if (char === ")" && --depth === 0) return i;
  }

  return -1;
}

function buildSteps(code) {
  const starts = findConsoleLogStarts(code);
  if (!starts.length) return [{ code }];

  const steps = [];
  let cursor = 0;

  starts.forEach((start) => {
    const openParen = code.indexOf("(", start);
    const closeParen = findClosingParen(code, openParen);
    const end = closeParen === -1 ? code.length : closeParen + 1;
    steps.push({ code: code.slice(cursor, end) });
    cursor = end;
  });

  if (code.slice(cursor).trim()) {
    steps.push({ code: code.slice(cursor) });
  }

  return steps;
}

function normalizeDeclarations(code) {
  return code
    .replace(
      /\b(let|const|var)\s+([A-Za-z_$][\w$]*)\s*;/g,
      "$2 = undefined;"
    )
    .replace(/\b(let|const|var)\s+([A-Za-z_$][\w$]*)/g, "$2");
}
// FIM: Detecção de console.log

// INÍCIO: Execução passo a passo
function createRunner(code) {
  const state = Object.create(null);
  const steps = buildSteps(normalizeDeclarations(code));
  const fakeConsole = createConsole();
  let stepIndex = 0;

  return {
    sourceCode: code,
    stepNext() {
      if (stepIndex >= steps.length) return false;

      try {
        const fn = new Function(
          "__state__",
          "console",
          `with (__state__) {\n${steps[stepIndex].code}\n}`
        );
        fn(state, fakeConsole);
        stepIndex++;
        return true;
      } catch (error) {
        appendLine(`${error.name}: ${error.message}`, true);
        stepIndex = steps.length;
        return false;
      }
    },
    runTo(target) {
      let executed = 0;
      while (executed < target && this.stepNext()) executed++;
      return executed;
    }
  };
}

function executeAll() {
  consoleOutput.innerHTML = "";

  try {
    const state = Object.create(null);
    const fn = new Function(
      "__state__",
      "console",
      `with (__state__) {\n${normalizeDeclarations(codeEditor.value)}\n}`
    );
    fn(state, createConsole());
  } catch (error) {
    appendLine(`${error.name}: ${error.message}`, true);
  }

  debugSession = null;
  breakpointCursor = findConsoleLogStarts(codeEditor.value).length;
  updateNavigation();
  renderLineNumbers();
}

function clearOutput() {
  consoleOutput.innerHTML = "";
  debugSession = null;
  breakpointCursor = 0;
  updateNavigation();
  renderLineNumbers();
}

function nextBreakpoint() {
  const code = codeEditor.value;

  if (!debugSession || debugSession.sourceCode !== code) {
    consoleOutput.innerHTML = "";
    debugSession = createRunner(code);
    breakpointCursor = 0;
  }

  if (debugSession.stepNext()) breakpointCursor++;
  updateNavigation();
  renderLineNumbers();
}

function previousBreakpoint() {
  if (breakpointCursor <= 0) return;

  const target = breakpointCursor - 1;
  consoleOutput.innerHTML = "";
  debugSession = createRunner(codeEditor.value);
  debugSession.runTo(target);
  breakpointCursor = target;

  updateNavigation();
  renderLineNumbers();
}
// FIM: Execução passo a passo

// INÍCIO: Navegação e números de linha
function getBreakpointLines() {
  const lines = new Set();
  findConsoleLogStarts(codeEditor.value).forEach((start) => {
    lines.add(codeEditor.value.slice(0, start).split("\n").length);
  });
  return [...lines].sort((a, b) => a - b);
}

function getVisualLineCounts(lines, style, lineHeight) {
  const mirror = document.createElement("div");
  mirror.setAttribute("aria-hidden", "true");
  Object.assign(mirror.style, {
    position: "fixed",
    top: "0",
    left: "-100000px",
    visibility: "hidden",
    boxSizing: "border-box",
    width: `${codeEditor.clientWidth}px`,
    padding: style.padding,
    font: style.font,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    tabSize: style.tabSize,
    whiteSpace: "pre-wrap",
    overflowWrap: "break-word",
    wordBreak: "normal"
  });

  const rows = lines.map((line) => {
    const row = document.createElement("div");
    row.textContent = line || "\u200b";
    row.style.minHeight = `${lineHeight}px`;
    mirror.appendChild(row);
    return row;
  });

  document.body.appendChild(mirror);
  const visualLineCounts = rows.map((row) =>
    Math.max(1, Math.round(row.getBoundingClientRect().height / lineHeight))
  );
  mirror.remove();
  return visualLineCounts;
}

function createLineGutter() {
  const wrapper = codeEditor.closest(".editor-wrapper");
  let gutter = document.getElementById("line-numbers-gutter");

  if (!gutter && wrapper) {
    gutter = document.createElement("div");
    gutter.id = "line-numbers-gutter";
    gutter.className = "line-numbers-gutter";
    gutter.setAttribute("aria-hidden", "true");
    wrapper.insertBefore(gutter, codeEditor);
  }

  return gutter;
}

function syncHeights() {
  const wrapper = codeEditor.closest(".editor-wrapper");
  codeEditor.style.height = "auto";

  const height = Math.max(460, codeEditor.scrollHeight + 4);
  codeEditor.style.height = `${height}px`;
  consoleOutput.style.height = `${height}px`;
  if (wrapper) wrapper.style.height = `${height}px`;

  const gutter = createLineGutter();
  if (gutter) gutter.style.height = `${height}px`;
}

function renderLineNumbers() {
  const gutter = createLineGutter();
  if (!gutter) return;

  const style = window.getComputedStyle(codeEditor);
  const lineHeight = parseFloat(style.lineHeight) || 21.6;
  const paddingTop = parseFloat(style.paddingTop) || 14.4;
  const breakpoints = getBreakpointLines();
  const breakpointSet = new Set(breakpoints);
  const reached = consoleOutput.querySelectorAll(".console-line:not(.error)").length;
  const hitLines = new Set(breakpoints.slice(0, reached));
  const lines = codeEditor.value.split("\n");
  const visualLineCounts = getVisualLineCounts(lines, style, lineHeight);
  let visualLineIndex = 0;

  gutter.innerHTML = "";
  lines.forEach((_, index) => {
    const lineNumber = index + 1;
    const item = document.createElement("span");
    item.className = "line-number-item";
    item.textContent = String(lineNumber);
    item.style.top = `${paddingTop + visualLineIndex * lineHeight + lineHeight / 2}px`;
    visualLineIndex += visualLineCounts[index];

    if (breakpointSet.has(lineNumber)) {
      item.classList.add("is-breakpoint");
      if (hitLines.has(lineNumber)) {
        item.classList.add("is-hit", "is-active");
      }
    }

    gutter.appendChild(item);
  });

  syncHeights();
  gutter.style.height = `${codeEditor.offsetHeight}px`;
}

function updateNavigation() {
  const total = findConsoleLogStarts(codeEditor.value).length;
  const reached = consoleOutput.querySelectorAll(".console-line:not(.error)").length;

  if (breakpointCursor > reached) breakpointCursor = reached;
  prevBreakpointBtn.disabled = breakpointCursor <= 0;
  breakpointBtn.disabled = total === 0 || breakpointCursor >= total;
  prevBreakpointBtn.setAttribute("aria-disabled", String(prevBreakpointBtn.disabled));
  breakpointBtn.setAttribute("aria-disabled", String(breakpointBtn.disabled));
}
// FIM: Navegação e números de linha

// INÍCIO: Eventos e inicialização
runBtn.addEventListener("click", executeAll);
breakpointBtn.addEventListener("click", nextBreakpoint);
prevBreakpointBtn.addEventListener("click", previousBreakpoint);
clearBtn.addEventListener("click", clearOutput);
window.addEventListener("resize", () => requestAnimationFrame(syncHeights));

new MutationObserver(() => {
  updateNavigation();
  renderLineNumbers();
}).observe(consoleOutput, { childList: true, subtree: true });

syncHeights();
renderLineNumbers();
updateNavigation();
// FIM: Eventos e inicialização

// INÍCIO: Badges do projeto
(() => {
  const badges = document.querySelector(".project-header-badges");
  const projects =
    window.CERT_PROJECTS_DATA ||
    window.PROJECTS_DATA ||
    window.JS_PROJECTS_DATA ||
    [];

  if (!badges || !projects.length) return;

  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const folderName = segments.find((segment) =>
    projects.some((item) => item.folder === segment)
  );
  const project = projects.find((item) => item.folder === folderName);

  if (!project) return;

  const kind = project.kind === "lab" ? "lab" : "workshop";
  const kindLabel = kind === "workshop" ? "Workshop" : "Lab";
  const statusClass = project.wip ? "project-badge--wip" : "project-badge--done";
  const statusLabel = project.wip ? "Em desenvolvimento" : "Concluído";

  badges.innerHTML =
    `<span class="project-badge project-badge--${kind}">${kindLabel}</span>` +
    `<span class="project-badge ${statusClass}">${statusLabel}</span>`;
})();
// FIM: Badges do projeto

// INÍCIO: Breadcrumb e título do projeto
(() => {
  const breadcrumb = document.querySelector(
    '.breadcrumb-bar .header-context[data-breadcrumb-root]'
  );
  const title = document.querySelector(".console-title-group h2");
  if (!breadcrumb) return;

  const rootName = breadcrumb.dataset.breadcrumbRoot || "Certifications";
  const segments = decodeURIComponent(window.location.pathname)
    .split("/")
    .filter(Boolean);
  const rootIndex = segments.lastIndexOf(rootName);
  if (rootIndex === -1) return;

  const trail = segments.slice(rootIndex + 1);
  if (trail.at(-1)?.toLowerCase() === "index.html") trail.pop();

  const clean = trail
    .map((segment) =>
      segment
        .replace(/^\d+_/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim()
    )
    .filter(Boolean);

  if (!clean.length) return;
  const projectName = clean.pop();
  if (title && projectName) title.textContent = projectName;
  if (projectName) document.title = `${projectName} - freeCodeCamp`;
  breadcrumb.textContent = clean.join(" / ");
})();
// FIM: Breadcrumb e título do projeto
