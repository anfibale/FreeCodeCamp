// script.js
// Executavel: nao (script de cliente executado pelo navegador via index.html)
// Motor do editor de 3 colunas: acordeao dinamico, filtros por step, execucao isolada e verificacao/submissao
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
  const stepListEl = challengeSection?.querySelector(".step-list");
  const checkListEl = document.querySelector("#check-test .check-list");
  const btnRunTest = document.getElementById("btn-run-test");

  const challengeTitleEl = document.querySelector("#test-console .tc-title");
  const badgesContainerEl = document.querySelector("#test-console .project-header-badges");

  const editorTextarea = document.getElementById("code-editor");
  const lineNumbersEl = document.getElementById("line-numbers");
  const activeEditorLabel = document.getElementById("active-editor-label");
  const activeOutputLabel = document.getElementById("active-output-label");
  const editorStatusEl = document.getElementById("editor-status");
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

  // ---------------- ESTADO DO EDITOR E VERIFICACAO ----------------
  const codeState = {
    html: `<!-- let's start! -->`,
    css: `/* let's start! */`,
    js: `// let's start!`,
    jsx: `{/* let's start! */}`,
    py: `# let's start!`
  };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  // Estado por step: { passed, submitted, snapshot }
  const stepVerificationState = Object.create(null);

  let activeStepNumber = "1";
  let activeEditorTab = null;
  let focusTimeoutId = null;

  // ---------------- UTILITARIOS DE DADOS E CAMINHO ----------------
  function getChallengeSteps() {
    return Array.isArray(window.CHALLENGE) ? window.CHALLENGE : [];
  }

  function getChallengeStep(stepNumber) {
    const steps = getChallengeSteps();
    return (
      steps.find((item) => String(item.Step) === String(stepNumber)) ||
      steps[0] ||
      null
    );
  }

  function normalizeCode(str = "") {
    return String(str).replace(/\r\n/g, "\n").trim();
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

  // ---------------- RENDERIZACAO DINAMICA DOS STEPS (COLUNAS ESQUERDA E DIREITA) ----------------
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

  function renderChallengeSteps() {
    const steps = getChallengeSteps();
    if (!steps.length) return;

    // Coluna esquerda: acordeao vertical empilhado
    if (stepListEl) {
      stepListEl.replaceChildren();

      steps.forEach((item, index) => {
        const stepNumber = String(item.Step ?? index + 1);
        const isFirst = index === 0;
        const tabId = `step-tab-${stepNumber}`;
        const panelId = `step-panel-${stepNumber}`;

        const wrapper = document.createElement("div");
        wrapper.className = "step-item";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = isFirst ? "step-tab active" : "step-tab";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(isFirst));
        btn.setAttribute("aria-expanded", String(isFirst));
        btn.setAttribute("aria-controls", panelId);
        btn.id = tabId;
        btn.dataset.step = stepNumber;

        const caret = document.createElement("span");
        caret.className = "step-caret";
        caret.setAttribute("aria-hidden", "true");
        caret.textContent = "▸";

        const title = document.createElement("span");
        title.className = "step-title";
        title.textContent = `Step ${stepNumber}`;

        btn.append(caret, title);

        const panel = document.createElement("div");
        panel.id = panelId;
        panel.className = isFirst ? "step-panel active" : "step-panel";
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tabId);
        panel.hidden = !isFirst;

        if (item.Description) {
          panel.appendChild(renderDescriptionNodes(item.Description));
        } else {
          const emptyMsg = document.createElement("p");
          emptyMsg.className = "step-empty";
          emptyMsg.textContent = "Enunciado ainda nao preenchido neste passo.";
          panel.appendChild(emptyMsg);
        }

        wrapper.append(btn, panel);
        stepListEl.appendChild(wrapper);
      });
    }

    // Coluna direita: linhas de verificacao empilhadas
    if (checkListEl) {
      checkListEl.replaceChildren();

      steps.forEach((item, index) => {
        const stepNumber = String(item.Step ?? index + 1);
        const isDone = item.Status === true;

        const row = document.createElement("div");
        row.className = "check-row";
        row.dataset.step = stepNumber;
        row.dataset.status = isDone ? "passed" : "";

        const label = document.createElement("span");
        label.className = "check-label";
        label.textContent = `Step ${stepNumber} - "`;

        const status = document.createElement("span");
        status.className = "check-status";
        status.setAttribute("aria-live", "polite");
        status.textContent = isDone ? "Passed" : "";

        const quote = document.createElement("span");
        quote.className = "check-quote";
        quote.textContent = '"';

        row.append(label, status, quote);
        checkListEl.appendChild(row);
      });
    }
  }

  function setCheckStepStatus(stepNumber, status) {
    const row = document.querySelector(`#check-test .check-row[data-step="${stepNumber}"]`);
    const statusEl = row?.querySelector(".check-status");
    if (!row || !statusEl) return;

    if (status === "passed") {
      row.dataset.status = "passed";
      statusEl.textContent = "Passed";
    } else if (status === "retry") {
      row.dataset.status = "retry";
      statusEl.textContent = "try again";
    } else {
      row.dataset.status = "";
      statusEl.textContent = "";
    }
  }

  // ---------------- ESTADO / MENSAGENS DO RODAPE ----------------
  function setEditorStatus(message = "", variant = "") {
    if (!editorStatusEl) return;
    editorStatusEl.textContent = message;
    editorStatusEl.classList.remove("is-error", "is-warning");
    if (variant) editorStatusEl.classList.add(variant);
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

  // ---------------- VERIFICACAO / SUBMISSAO POR STEP ----------------
  function getEditorsSnapshot(stepData) {
    const enabled = stepData?.Editors || {};
    const keys = ["HTML", "CSS", "JS", "JSX", "PY"];
    const snapshotObj = {};

    keys.forEach((key) => {
      if (enabled[key] === true) {
        snapshotObj[key] = normalizeCode(codeState[key.toLowerCase()] || "");
      }
    });

    return JSON.stringify(snapshotObj);
  }

  function getStepVerState(stepNumber) {
    const key = String(stepNumber);
    if (!stepVerificationState[key]) {
      const stepData = getChallengeStep(key);
      stepVerificationState[key] = {
        passed: false,
        submitted: Boolean(stepData?.Status === true),
        snapshot: null
      };
    }
    return stepVerificationState[key];
  }

  function syncTestButtonUI() {
    if (!btnRunTest) return;
    const stepData = getChallengeStep(activeStepNumber);
    const stepNumber = String(stepData?.Step ?? activeStepNumber ?? "1");
    const ver = getStepVerState(stepNumber);

    const canSubmit = ver.passed && getEditorsSnapshot(stepData) === ver.snapshot;
    btnRunTest.textContent = canSubmit ? "submeter" : "Verificar";
    btnRunTest.classList.toggle("is-ready-submit", canSubmit);
  }

  function invalidateCurrentStepVerification() {
    const stepData = getChallengeStep(activeStepNumber);
    const stepNumber = String(stepData?.Step ?? activeStepNumber ?? "1");
    const ver = getStepVerState(stepNumber);

    if (ver.passed && getEditorsSnapshot(stepData) !== ver.snapshot) {
      ver.passed = false;
      ver.snapshot = null;
      if (!ver.submitted) {
        setCheckStepStatus(stepNumber, "");
      }
      setEditorStatus("codigo alterado - volta a clicar em Verificar", "is-warning");
      syncTestButtonUI();
    }
  }

  function evaluateStepTest(stepData) {
    if (!stepData) return false;
    syncCodeStateFromEditor();

    const expectedEditors = stepData.Solutions?.Editors || {};
    const enabledEditors = stepData.Editors || {};
    const editorKeys = ["HTML", "CSS", "JS", "JSX", "PY"];
    const activeKeys = editorKeys.filter((key) => enabledEditors[key] === true);

    const hasExpectedSolution = activeKeys.some(
      (key) => normalizeCode(expectedEditors[key] || "").length > 0
    );

    // Fallback para steps sem solucao preenchida no challenge-data.js
    if (!hasExpectedSolution) {
      return activeKeys.some(
        (key) => normalizeCode(codeState[key.toLowerCase()] || "").length > 0
      );
    }

    return activeKeys.every((key) => {
      const actual = normalizeCode(codeState[key.toLowerCase()] || "");
      const expected = normalizeCode(expectedEditors[key] || "");
      return actual === expected;
    });
  }

  // ---------------- FILTRO DE EDITORES E SAIDAS POR STEP ----------------
  function isOutputTabAvailable(tabName) {
    const btn = outputTabs.find((el) => el.dataset.outputTab === tabName);
    return Boolean(btn && !btn.hidden);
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

    setEditorStatus("");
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

  function applyStepConfig(stepNumber) {
    const stepData = getChallengeStep(stepNumber);
    activeStepNumber = String(stepData?.Step ?? stepNumber ?? "1");

    const editorsCfg = stepData?.Editors || {};
    const outputsCfg = stepData?.Outputs || {};

    const editorMap = {
      html: editorsCfg.HTML,
      css: editorsCfg.CSS,
      js: editorsCfg.JS,
      jsx: editorsCfg.JSX,
      py: editorsCfg.PY
    };

    editorTabs.forEach((btn) => {
      const enabled = Boolean(editorMap[btn.dataset.editorTab]);
      btn.hidden = !enabled;
      if (!enabled) {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      }
    });

    const firstEnabledEditor = editorTabs.find((btn) => !btn.hidden);
    if (firstEnabledEditor) {
      switchEditorTab(firstEnabledEditor.dataset.editorTab);
    } else if (editorTextarea) {
      activeEditorTab = null;
      editorTextarea.value = "";
      if (activeEditorLabel) activeEditorLabel.textContent = "Sem editor";
      setEditorStatus("");
      updateLineNumbers();
    }

    const outputMap = {
      preview: outputsCfg.Preview,
      console: outputsCfg.Console
    };

    outputTabs.forEach((btn) => {
      const enabled = Boolean(outputMap[btn.dataset.outputTab]);
      btn.hidden = !enabled;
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

    syncTestButtonUI();
  }

  function openStepByNumber(stepNumber) {
    const targetTab = challengeSection?.querySelector(`.step-tab[data-step="${stepNumber}"]`);
    if (!targetTab) return;

    const tabs = Array.from(challengeSection.querySelectorAll(".step-tab"));
    tabs.forEach((otherTab) => {
      const panelId = otherTab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      otherTab.classList.remove("active");
      otherTab.setAttribute("aria-selected", "false");
      otherTab.setAttribute("aria-expanded", "false");
      if (panel) {
        panel.classList.remove("active");
        panel.hidden = true;
      }
    });

    const panelId = targetTab.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    targetTab.classList.add("active");
    targetTab.setAttribute("aria-selected", "true");
    targetTab.setAttribute("aria-expanded", "true");
    if (panel) {
      panel.classList.add("active");
      panel.hidden = false;
    }

    applyStepConfig(stepNumber);
    runCode({ shouldFocusOutput: false });
  }

  // ---------------- EVENTOS DO ACORDEAO E EDITOR ----------------
  challengeSection?.addEventListener("click", (event) => {
    const tab = event.target.closest(".step-tab");
    if (!tab || !challengeSection.contains(tab)) return;

    const stepNum = tab.dataset.step || tab.id.replace("step-tab-", "");
    const isOpen = tab.getAttribute("aria-expanded") === "true";

    const tabs = Array.from(challengeSection.querySelectorAll(".step-tab"));
    tabs.forEach((otherTab) => {
      const panelId = otherTab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      otherTab.classList.remove("active");
      otherTab.setAttribute("aria-selected", "false");
      otherTab.setAttribute("aria-expanded", "false");
      if (panel) {
        panel.classList.remove("active");
        panel.hidden = true;
      }
    });

    if (!isOpen) {
      const panelId = tab.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("aria-expanded", "true");
      if (panel) {
        panel.classList.add("active");
        panel.hidden = false;
      }
    }

    applyStepConfig(stepNum);
    runCode({ shouldFocusOutput: false });
  });

  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    editorTextarea.addEventListener("input", () => {
      syncCodeStateFromEditor();
      setEditorStatus("");
      updateLineNumbers();
      invalidateCurrentStepVerification();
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
      setEditorStatus("");
      updateLineNumbers();
      invalidateCurrentStepVerification();
    });
  }

  editorTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden) switchEditorTab(btn.dataset.editorTab);
    });
  });

  outputTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden) switchOutputTab(btn.dataset.outputTab);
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
      setEditorStatus("erro de execucao", "is-error");
      if (isOutputTabAvailable("console")) {
        switchOutputTab("console");
      }
      focusOutputPane();
    }
  });

  function jsInteractsWithUser(code) {
    return /\b(console\.(log|warn|error|info|table|dir)|prompt|confirm|alert|readline)\s*\(/i.test(code);
  }

  function stripStarterComment(tab, code) {
    const patterns = {
      html: /^\s*<!--\s*let's start!\s*-->\s*/i,
      css: /^\s*\/\*\s*let's start!\s*\*\/\s*/i,
      js: /^\s*\/\/\s*let's start![^\n]*\n?/i,
      jsx: /^\s*\{\s*\/\*\s*let's start!\s*\*\/\s*\}\s*/i,
      py: /^\s*#\s*let's start![^\n]*\n?/i
    };
    const rx = patterns[tab];
    return rx ? code.replace(rx, "") : code;
  }

  function validateActiveCode(tab, code) {
    const withoutComment = stripStarterComment(tab, code).trim();
    if (!withoutComment) {
      return { ok: false, message: "codigo nao valido", variant: "is-warning" };
    }
    if (tab === "jsx" || tab === "py") {
      return { ok: false, message: "codigo nao valido", variant: "is-warning" };
    }
    if (tab === "js") {
      try {
        new Function(code);
      } catch {
        return { ok: false, message: "codigo nao valido", variant: "is-error" };
      }
    }
    return { ok: true, message: "", variant: "" };
  }

  function runCode({ shouldFocusOutput = false } = {}) {
    if (!previewFrame) return;
    syncCodeStateFromEditor();
    clearConsole();
    setEditorStatus("");

    const currentTab = activeEditorTab || "html";
    const currentCode = codeState[currentTab] ?? "";

    if (currentTab === "jsx" || currentTab === "py") {
      if (stripStarterComment(currentTab, currentCode).trim()) {
        appendLog(
          "warn",
          `Nota: o preview executa apenas o separador ativo em HTML, CSS ou JS puro (${currentTab.toUpperCase()} nao e compilado aqui).`
        );
      }
      if (shouldFocusOutput) {
        setEditorStatus("codigo nao valido", "is-warning");
        if (isOutputTabAvailable("console")) switchOutputTab("console");
        focusOutputPane();
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const validation = validateActiveCode(currentTab, currentCode);
    if (!validation.ok) {
      if (shouldFocusOutput) {
        setEditorStatus(validation.message, validation.variant);
      }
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

  btnRun?.addEventListener("click", () => runCode({ shouldFocusOutput: true }));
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

  // ---------------- ACAO DO BOTAO VERIFICAR / SUBMETER ----------------
  btnRunTest?.addEventListener("click", () => {
    syncCodeStateFromEditor();

    const stepData = getChallengeStep(activeStepNumber);
    const stepNumber = String(stepData?.Step ?? activeStepNumber ?? "1");
    const ver = getStepVerState(stepNumber);
    const currentSnapshot = getEditorsSnapshot(stepData);
    const isValidPass = ver.passed && ver.snapshot === currentSnapshot;

    // 1) Se ainda nao passou (ou se o codigo mudou apos passar), corre o teste
    if (!isValidPass) {
      const passed = evaluateStepTest(stepData);
      if (passed) {
        ver.passed = true;
        ver.snapshot = currentSnapshot;
        setCheckStepStatus(stepNumber, "passed");
        setEditorStatus("teste ok - clica em submeter para avancar", "");
      } else {
        ver.passed = false;
        ver.snapshot = null;
        setCheckStepStatus(stepNumber, "retry");
        setEditorStatus("teste falhou - tenta novamente", "is-warning");
      }
      syncTestButtonUI();
      return;
    }

    // 2) Ja passou e codigo inalterado -> submete e avanca para o proximo step
    ver.submitted = true;
    if (stepData) stepData.Status = true;
    setCheckStepStatus(stepNumber, "passed");

    const steps = getChallengeSteps();
    const currentIdx = steps.findIndex((item) => String(item.Step) === stepNumber);
    const nextStep = currentIdx >= 0 ? steps[currentIdx + 1] : null;

    if (nextStep) {
      openStepByNumber(String(nextStep.Step));
      setEditorStatus(`Step ${stepNumber} submetido - a avancar para Step ${nextStep.Step}`, "");
    } else {
      syncTestButtonUI();
      setEditorStatus("Workshop concluido!", "");
    }
  });

  // ---------------- INICIALIZACAO ----------------
  renderChallengeSteps();
  applyStepConfig(getChallengeSteps()[0]?.Step ?? "1");
  runCode({ shouldFocusOutput: false });
});