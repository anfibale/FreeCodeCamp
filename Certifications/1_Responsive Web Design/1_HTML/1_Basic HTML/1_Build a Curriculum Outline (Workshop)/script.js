// script.js
// Executavel: nao (script de cliente executado pelo navegador via index.html)
// Motor do editor: #challenge-test mostra seletor de steps (1..N) + titulo centrado + enunciado,
// e aplica estado cinzento/desativado dinamico aos tabs de editor, saida e botao Executar.
document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNANCIA DE TEMA (Global_theme.css) ----------------
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Atualiza o rotulo do botao conforme a classe ativa no <body>
  function updateThemeButton() {
    if (!themeToggleBtn) return;
    const isDark = document.body.classList.contains("dark-mode");
    themeToggleBtn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      updateThemeButton();
    });
    updateThemeButton();
  }

  // ---------------- REFERENCIAS DO DOM ----------------
  const challengeSection = document.getElementById("challenge-test");
  const stepPickerEl = document.getElementById("step-picker");
  const stepListEl = challengeSection?.querySelector(".step-list");

  const challengeTitleEl = document.querySelector("#test-console .tc-title");
  const badgesContainerEl = document.querySelector("#test-console .project-header-badges");

  const editorTextarea = document.getElementById("code-editor");
  const lineNumbersEl = document.getElementById("line-numbers");
  const activeEditorLabel = document.getElementById("active-editor-label");
  const activeOutputLabel = document.getElementById("active-output-label");
  const outputPaneEl = document.querySelector("[data-output-pane]");

  const editorTabs = Array.from(document.querySelectorAll("[data-editor-tab]"));
  const outputTabs = Array.from(document.querySelectorAll("[data-output-tab]"));

  const consoleView = document.getElementById("console-view");
  const previewView = document.getElementById("preview-view");
  const consoleLogsEl = document.getElementById("console-logs");
  const previewFrame = document.getElementById("preview-frame");

  const btnRun = document.getElementById("btn-run");
  const btnClear = document.getElementById("btn-clear");

  const userInputForm = document.getElementById("user-input-form");
  const userInputEl = document.getElementById("user-input");

  // ---------------- ESTADO DO EDITOR ----------------
  const codeState = {
    html: "",
    css: "",
    js: "",
    jsx: "",
    py: ""
  };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  let activeStepIndex = 0;
  let activeEditorTab = null;
  let focusTimeoutId = null;

  // ---------------- UTILITARIOS DE DADOS E CAMINHO ----------------
  function getChallengeSteps() {
    return Array.isArray(window.CHALLENGE) ? window.CHALLENGE : [];
  }

  function getChallengeStepByIndex(index) {
    const steps = getChallengeSteps();
    if (!steps.length) return null;
    const safeIndex = Math.max(0, Math.min(index, steps.length - 1));
    return steps[safeIndex];
  }

  function getPathSegments(rawPath) {
    if (!rawPath) return [];
    let decoded = rawPath;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      decoded = rawPath;
    }
    return decoded
      .split(/[?#]/)[0]
      .replace(/\\/g, "/")
      .split("/")
      .filter(Boolean);
  }

  function getChallengeTitleFromPath() {
    const candidates = [window.location.pathname, document.referrer];

    for (const raw of candidates) {
      const parts = getPathSegments(raw);
      if (!parts.length) continue;

      const lastPart = parts[parts.length - 1];
      const folderName = /\.[a-z0-9]+$/i.test(lastPart)
        ? parts[parts.length - 2]
        : lastPart;

      if (!folderName) continue;

      const normalized = folderName
        .replace(/^\d+[_\-\s]+/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim();

      if (normalized && normalized.toLowerCase() !== "sctruct page") {
        return normalized;
      }
    }

    return "Editor Web";
  }

  if (challengeTitleEl) {
    challengeTitleEl.textContent = getChallengeTitleFromPath();
  }

  function collectProjectsList() {
    const allData = window.ALL_Data;
    if (allData && typeof allData === "object") {
      return [
        ...(Array.isArray(allData.CERTIFICATIONS_ALL_PROJECTS_DATA)
          ? allData.CERTIFICATIONS_ALL_PROJECTS_DATA
          : []),
        ...(Array.isArray(allData.LEGACY_ALL_PROJECTS_DATA)
          ? allData.LEGACY_ALL_PROJECTS_DATA
          : [])
      ];
    }

    return (
      window.CERT_1_PROJECTS_DATA ||
      window.CERT_PROJECTS_DATA ||
      window.PROJECTS_DATA ||
      []
    );
  }

  function resolveProjectMeta() {
    const segments = [
      ...getPathSegments(window.location.pathname),
      ...getPathSegments(document.referrer)
    ];

    const projects = collectProjectsList();
    const matched = Array.isArray(projects)
      ? projects.find((item) => item?.folder && segments.includes(item.folder))
      : null;

    if (matched) {
      const kind = String(matched.kind || "").toLowerCase() === "lab" ? "lab" : "workshop";
      return {
        kind,
        kindLabel: kind === "lab" ? "Lab" : "Workshop",
        wip: typeof matched.wip === "boolean" ? matched.wip : null
      };
    }

    const folderMatch = segments.find((seg) => /\((workshop|lab)\)$/i.test(seg));
    if (folderMatch) {
      const isLab = /\(lab\)$/i.test(folderMatch);
      return {
        kind: isLab ? "lab" : "workshop",
        kindLabel: isLab ? "Lab" : "Workshop",
        wip: null
      };
    }

    return null;
  }

  function renderProjectBadges() {
    if (!badgesContainerEl) return;
    const meta = resolveProjectMeta();
    badgesContainerEl.replaceChildren();
    if (!meta) return;

    const kindBadge = document.createElement("span");
    kindBadge.className = `project-badge project-badge--${meta.kind}`;
    kindBadge.textContent = meta.kindLabel;
    badgesContainerEl.appendChild(kindBadge);

    if (typeof meta.wip === "boolean") {
      const statusBadge = document.createElement("span");
      statusBadge.className = `project-badge ${
        meta.wip ? "project-badge--wip" : "project-badge--done"
      }`;
      statusBadge.textContent = meta.wip ? "Em desenvolvimento" : "Concluido";
      badgesContainerEl.appendChild(statusBadge);
    }
  }

  renderProjectBadges();

  // ---------------- CONSTRUCAO DA SOLUCAO ACUMULADA POR STEP ----------------
  // Extrai o mapa de solucoes por editor aceitando `Solutions.Editors` ou `Solutions` direto
  function extractEditorsSolutions(stepObj) {
    const sol = stepObj?.Solutions;
    if (!sol || typeof sol !== "object") return {};
    if (sol.Editors && typeof sol.Editors === "object") return sol.Editors;
    return sol;
  }

  // Aplica uma entrada de solucao (string completa, array ou { line, value }) ao buffer de linhas
  function applyEditorSolutionEntry(lines, entry) {
    if (entry === null || entry === undefined || entry === "") return;

    if (typeof entry === "string") {
      const splitLines = entry.replace(/\r\n/g, "\n").split("\n");
      lines.length = 0;
      splitLines.forEach((l) => lines.push(l));
      return;
    }

    if (Array.isArray(entry)) {
      entry.forEach((item) => applyEditorSolutionEntry(lines, item));
      return;
    }

    if (typeof entry === "object") {
      const val = entry.value ?? entry.code ?? entry.text ?? entry.content;
      if (val !== undefined) {
        const lineNum = Math.max(1, parseInt(entry.line ?? entry.row ?? 1, 10) || 1);
        const idx = lineNum - 1;
        while (lines.length <= idx) {
          lines.push("");
        }
        lines[idx] = String(val);
        return;
      }

      if (Array.isArray(entry.lines)) {
        entry.lines.forEach((l, i) => {
          lines[i] = String(l ?? "");
        });
      }
    }
  }

  // Acumula todas as solucoes desde o Step 1 ate ao passo selecionado
  function buildCodeStateUpToStep(targetIndex) {
    const steps = getChallengeSteps();
    const keys = ["HTML", "CSS", "JS", "JSX", "PY"];
    const lineBuffers = {
      html: [],
      css: [],
      js: [],
      jsx: [],
      py: []
    };

    const limit = Math.min(targetIndex, steps.length - 1);
    for (let i = 0; i <= limit; i += 1) {
      const editorsSol = extractEditorsSolutions(steps[i]);
      keys.forEach((key) => {
        const lower = key.toLowerCase();
        const entry = editorsSol[key] ?? editorsSol[lower];
        if (entry !== undefined && entry !== "") {
          applyEditorSolutionEntry(lineBuffers[lower], entry);
        }
      });
    }

    return {
      html: lineBuffers.html.join("\n"),
      css: lineBuffers.css.join("\n"),
      js: lineBuffers.js.join("\n"),
      jsx: lineBuffers.jsx.join("\n"),
      py: lineBuffers.py.join("\n")
    };
  }

  // ---------------- SELETOR DE STEPS (COLUNA ESQUERDA) ----------------
  function renderStepPicker() {
    if (!stepPickerEl) return;
    const steps = getChallengeSteps();
    stepPickerEl.replaceChildren();

    steps.forEach((stepItem, idx) => {
      const label = String(stepItem.Step ?? idx + 1);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "step-chip";
      btn.textContent = label;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-label", `Ir para Step ${label}`);
      btn.setAttribute("aria-selected", String(idx === activeStepIndex));
      btn.classList.toggle("is-active", idx === activeStepIndex);
      btn.addEventListener("click", () => goToStep(idx));
      stepPickerEl.appendChild(btn);
    });
  }

  // ---------------- SECCAO #challenge-test: TITULO CENTRADO + ENUNCIADO ----------------
  function renderDescriptionNodes(description = "") {
    const fragment = document.createDocumentFragment();
    const blocks = String(description)
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    const codeLineRx =
      /^(<\/?[a-z0-9]+[^>]*>|Welcome to freeCodeCamp|Full-Stack Curriculum|Learn the skills to become a full-stack developer|Introduction to JavaScript|JavaScript adds interactivity to a webpage)$/i;

    blocks.forEach((block) => {
      const lines = block.split("\n");
      if (lines.length === 1 && codeLineRx.test(block)) {
        const pre = document.createElement("pre");
        pre.className = "step-code";
        const code = document.createElement("code");
        code.textContent = block;
        pre.appendChild(code);
        fragment.appendChild(pre);
      } else {
        const p = document.createElement("p");
        p.textContent = block;
        fragment.appendChild(p);
      }
    });

    return fragment;
  }

  function renderCurrentChallengeStep(stepData, index) {
    if (!stepListEl || !stepData) return;

    const currentStep = String(stepData.Step ?? index + 1);
    stepListEl.replaceChildren();

    const heading = document.createElement("h2");
    heading.className = "step-heading";
    heading.dataset.step = currentStep;
    heading.textContent = `Step ${currentStep}`;

    const panel = document.createElement("div");
    panel.className = "step-panel active";

    if (stepData.Description) {
      panel.appendChild(renderDescriptionNodes(stepData.Description));
    } else {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "step-empty";
      emptyMsg.textContent = "Enunciado ainda nao preenchido neste passo.";
      panel.appendChild(emptyMsg);
    }

    stepListEl.append(heading, panel);
  }

  function focusOutputPane() {
    if (!outputPaneEl) return;
    outputPaneEl.classList.remove("is-focused");
    void outputPaneEl.offsetWidth;
    outputPaneEl.classList.add("is-focused");
    clearTimeout(focusTimeoutId);
    focusTimeoutId = setTimeout(() => {
      outputPaneEl.classList.remove("is-focused");
    }, 900);
  }

  function syncCodeStateFromEditor() {
    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }
  }

  // ---------------- NUMERACAO DE LINHAS ----------------
  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;
    const lines = editorTextarea.value.split("\n");
    lineNumbersEl.textContent = lines.map((_, i) => String(i + 1)).join("\n");
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  }

  // ---------------- FILTRO DE EDITORES, SAIDAS E BOTAO EXECUTAR ----------------
  function isOutputTabAvailable(tabName) {
    const btn = outputTabs.find((el) => el.dataset.outputTab === tabName);
    return Boolean(btn && !btn.hidden);
  }

  function syncRunButtonState(editorsCfg = {}) {
    if (!btnRun) return;
    const usesExecutableEditor = Boolean(
      editorsCfg.JS || editorsCfg.JSX || editorsCfg.PY
    );
    btnRun.disabled = !usesExecutableEditor;
    btnRun.classList.toggle("is-disabled-muted", !usesExecutableEditor);
    btnRun.setAttribute("aria-disabled", String(!usesExecutableEditor));
  }

  function switchEditorTab(tab) {
    const visibleTabs = editorTabs.filter((btn) => !btn.hidden);
    if (!visibleTabs.length) return;

    const targetBtn =
      visibleTabs.find((btn) => btn.dataset.editorTab === tab) || visibleTabs[0];
    const targetTab = targetBtn.dataset.editorTab;

    syncCodeStateFromEditor();
    activeEditorTab = targetTab;

    editorTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.editorTab === targetTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    if (activeEditorLabel) {
      activeEditorLabel.textContent = editorLabels[targetTab] || "Editor";
    }

    if (editorTextarea) {
      editorTextarea.value = codeState[targetTab] ?? "";
      editorTextarea.scrollTop = 0;
    }

    updateLineNumbers();
  }

  function switchOutputTab(tab) {
    const visibleTabs = outputTabs.filter((btn) => !btn.hidden);
    if (!visibleTabs.length) {
      consoleView?.classList.remove("active");
      previewView?.classList.remove("active");
      if (userInputForm) userInputForm.hidden = true;
      if (activeOutputLabel) activeOutputLabel.textContent = "Sem saida";
      return;
    }

    const targetBtn =
      visibleTabs.find((btn) => btn.dataset.outputTab === tab) || visibleTabs[0];
    const targetTab = targetBtn.dataset.outputTab;

    outputTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.outputTab === targetTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    const isConsole = targetTab === "console";
    consoleView?.classList.toggle("active", isConsole);
    previewView?.classList.toggle("active", !isConsole);
    if (userInputForm) userInputForm.hidden = !isConsole;
    if (activeOutputLabel) {
      activeOutputLabel.textContent = isConsole ? "Console" : "Preview";
    }
  }

  function applyStepConfig(index) {
    const steps = getChallengeSteps();
    if (!steps.length) {
      renderCurrentChallengeStep(
        { Step: "1", Description: "Sem passos carregados." },
        0
      );
      syncRunButtonState({});
      return;
    }

    activeStepIndex = Math.max(0, Math.min(index, steps.length - 1));
    const stepData = getChallengeStepByIndex(activeStepIndex);

    // Recalcula o estado dos editores para o step atual antes de sincronizar separadores
    const built = buildCodeStateUpToStep(activeStepIndex);
    codeState.html = built.html;
    codeState.css = built.css;
    codeState.js = built.js;
    codeState.jsx = built.jsx;
    codeState.py = built.py;

    renderStepPicker();
    renderCurrentChallengeStep(stepData, activeStepIndex);

    const editorsCfg = stepData?.Editors || {};
    const outputsCfg = stepData?.Outputs || {};

    const editorMap = {
      html: Boolean(editorsCfg.HTML),
      css: Boolean(editorsCfg.CSS),
      js: Boolean(editorsCfg.JS),
      jsx: Boolean(editorsCfg.JSX),
      py: Boolean(editorsCfg.PY)
    };

    // Se apenas 1 editor estiver a true, o botao fica cinzento e desativado (mantido no DOM)
    const enabledEditorCount = Object.values(editorMap).filter(Boolean).length;
    const lockSingleEditorTab = enabledEditorCount === 1;

    editorTabs.forEach((btn) => {
      const enabled = editorMap[btn.dataset.editorTab];
      btn.hidden = !enabled;
      btn.disabled = !enabled || lockSingleEditorTab;
      btn.classList.toggle("is-locked-single", enabled && lockSingleEditorTab);
      btn.setAttribute("aria-disabled", String(!enabled || lockSingleEditorTab));
      if (!enabled) {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      }
    });

    const firstEnabledEditor = editorTabs.find((btn) => !btn.hidden);
    if (firstEnabledEditor) {
      activeEditorTab = null;
      switchEditorTab(firstEnabledEditor.dataset.editorTab);
    } else if (editorTextarea) {
      activeEditorTab = null;
      editorTextarea.value = "";
      if (activeEditorLabel) activeEditorLabel.textContent = "Sem editor";
      updateLineNumbers();
    }

    const outputMap = {
      preview: Boolean(outputsCfg.Preview),
      console: Boolean(outputsCfg.Console)
    };

    // Se apenas 1 saida estiver a true, o botao fica cinzento e desativado (mantido no DOM)
    const enabledOutputCount = Object.values(outputMap).filter(Boolean).length;
    const lockSingleOutputTab = enabledOutputCount === 1;

    outputTabs.forEach((btn) => {
      const enabled = outputMap[btn.dataset.outputTab];
      btn.hidden = !enabled;
      btn.disabled = !enabled || lockSingleOutputTab;
      btn.classList.toggle("is-locked-single", enabled && lockSingleOutputTab);
      btn.setAttribute("aria-disabled", String(!enabled || lockSingleOutputTab));
      if (!enabled) {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      }
    });

    const firstEnabledOutput = outputTabs.find((btn) => !btn.hidden);
    if (firstEnabledOutput) {
      switchOutputTab(firstEnabledOutput.dataset.outputTab);
    } else {
      switchOutputTab("");
    }

    syncRunButtonState(editorsCfg);
  }

  function goToStep(index) {
    applyStepConfig(index);
    runCode({ shouldFocusOutput: false });
  }

  // ---------------- EVENTOS DO EDITOR ----------------
  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    editorTextarea.addEventListener("input", () => {
      syncCodeStateFromEditor();
      updateLineNumbers();
    });

    editorTextarea.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      event.preventDefault();
      const start = editorTextarea.selectionStart;
      const end = editorTextarea.selectionEnd;
      editorTextarea.value =
        editorTextarea.value.slice(0, start) + "  " + editorTextarea.value.slice(end);
      editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
      syncCodeStateFromEditor();
      updateLineNumbers();
    });
  }

  editorTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden && !btn.disabled) switchEditorTab(btn.dataset.editorTab);
    });
  });

  outputTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden && !btn.disabled) switchOutputTab(btn.dataset.outputTab);
    });
  });

  // ---------------- CONSOLE E EXECUCAO ISOLADA ----------------
  function appendLog(type, text) {
    if (!consoleLogsEl || !consoleView) return;
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;
    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  function clearConsole() {
    if (consoleLogsEl) consoleLogsEl.replaceChildren();
  }

  window.addEventListener("message", (event) => {
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    const data = event.data;
    if (!data || data.source !== "playground-iframe") return;

    appendLog(data.type, data.message);

    if (data.type === "error") {
      if (isOutputTabAvailable("console")) {
        switchOutputTab("console");
      }
      focusOutputPane();
    }
  });

  function jsInteractsWithUser(code) {
    return /\b(console\.(log|warn|error|info|table|dir)|prompt|confirm|alert|readline)\s*\(/i.test(code);
  }

  function validateActiveCode(tab, code) {
    if (!String(code).trim()) return { ok: false };
    if (tab === "jsx" || tab === "py") return { ok: false };
    if (tab === "js") {
      try {
        new Function(code);
      } catch {
        return { ok: false };
      }
    }
    return { ok: true };
  }

  function runCode({ shouldFocusOutput = false } = {}) {
    if (!previewFrame) return;
    syncCodeStateFromEditor();
    clearConsole();

    const currentTab = activeEditorTab || "html";
    const currentCode = codeState[currentTab] ?? "";

    if (currentTab === "jsx" || currentTab === "py") {
      if (String(currentCode).trim()) {
        appendLog(
          "warn",
          `Nota: o preview executa apenas o separador ativo em HTML, CSS ou JS puro (${currentTab.toUpperCase()} nao e compilado aqui).`
        );
      }
      if (shouldFocusOutput) {
        if (isOutputTabAvailable("console")) switchOutputTab("console");
        focusOutputPane();
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const validation = validateActiveCode(currentTab, currentCode);
    if (!validation.ok) {
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const bridgeScript = `
      (function () {
        function formatArg(arg) {
          if (typeof arg === "object" && arg !== null) {
            try { return JSON.stringify(arg, null, 2); } catch { return String(arg); }
          }
          return String(arg);
        }
        function send(type, args) {
          const message = Array.from(args).map(formatArg).join(" ");
          parent.postMessage({ source: "playground-iframe", type, message }, "*");
        }
        const origLog = console.log;
        const origWarn = console.warn;
        const origError = console.error;
        console.log = function (...args) { send("info", args); origLog.apply(console, args); };
        console.warn = function (...args) { send("warn", args); origWarn.apply(console, args); };
        console.error = function (...args) { send("error", args); origError.apply(console, args); };
        window.addEventListener("error", (e) => { send("error", [e.message || "Erro de execucao"]); });
        window.addEventListener("message", (event) => {
          if (event.source !== window.parent) return;
          const data = event.data;
          if (!data || data.target !== "playground-eval") return;
          try {
            const fn = new Function(data.code);
            const result = fn();
            if (result !== undefined) send("result", ["<- " + formatArg(result)]);
          } catch (err) {
            send("error", [String(err)]);
          }
        });
      })();
    `;

    let styleBlock = "";
    let bodyContent = "";
    let scriptBlock = "";

    if (currentTab === "css") {
      styleBlock = `<style>${currentCode.replace(/<\/style>/gi, "<\\/style>")}</style>`;
    } else if (currentTab === "js") {
      const safeJs = currentCode.replace(/<\/script>/gi, "<\\/script>");
      scriptBlock = `
        <script>${bridgeScript}<\/script>
        <script>try { ${safeJs} } catch (err) { console.error(String(err)); }<\/script>
      `;
    } else {
      bodyContent = currentCode;
      scriptBlock = `<script>${bridgeScript}<\/script>`;
    }

    previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" />${styleBlock}</head><body>${bodyContent}${scriptBlock}</body></html>`;

    if (shouldFocusOutput) {
      if ((currentTab === "html" || currentTab === "css") && isOutputTabAvailable("preview")) {
        switchOutputTab("preview");
      } else if (currentTab === "js" && jsInteractsWithUser(currentCode) && isOutputTabAvailable("console")) {
        switchOutputTab("console");
      }
      focusOutputPane();
    }
  }

  btnRun?.addEventListener("click", () => {
    if (!btnRun.disabled) runCode({ shouldFocusOutput: false });
  });
  btnClear?.addEventListener("click", clearConsole);

  if (userInputForm && userInputEl) {
    userInputForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const command = userInputEl.value.trim();
      if (!command) return;
      appendLog("cmd", `> ${command}`);
      previewFrame?.contentWindow?.postMessage({ target: "playground-eval", code: command }, "*");
      userInputEl.value = "";
    });
  }

  // ---------------- INICIALIZACAO ----------------
  applyStepConfig(0);
  runCode({ shouldFocusOutput: false });
});