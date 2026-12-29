// .js
// Ficheiro: 2_JavaScript/Painel/script.js
// Finalidade: Motor do editor de 2 colunas para a faixa 2_JavaScript — aguarda
// `window.CHALLENGE_DATA_READY`, le `?project=`, navega entre steps de
// `window.CHALLENGE`, acumula solucoes ate ao step ativo, aplica `Editable` por
// step (incluindo esconder/mostrar a barra de guardar), aplica `ConsoleInput`
// por step no input/Enviar da consola, gere editores/saidas/Executar/iframe,
// controla Anterior/Proximo entre projetos e permite guardar o delta
// (1 entrada por linha) em `challenge-data.js`.

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================================================
  // 1. ALTERNANCIA DE TEMA (Global_theme.css)
  // ==========================================================================
  const themeToggleBtn = document.getElementById("theme-toggle");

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

  // ==========================================================================
  // 2. REFERENCIAS DO DOM
  // ==========================================================================
  const challengeSection = document.getElementById("challenge-test");
  const stepPickerEl = document.getElementById("step-picker");
  const stepListEl = challengeSection?.querySelector(".step-list");
  const stepScrollAreaEl = challengeSection?.querySelector(".step-scroll-area");
  const stepScrollTrackEl = challengeSection?.querySelector(".step-scroll-track");
  const stepScrollThumbEl = challengeSection?.querySelector(".step-scroll-thumb");
  const stepSaveBarEl = challengeSection?.querySelector(".step-save-bar");
  const btnSaveSolution = document.getElementById("btn-save-solution");
  const saveSolutionStatusEl = document.getElementById("save-solution-status");

  const challengeTitleEl = document.querySelector("#test-console .tc-title");
  const badgesContainerEl = document.querySelector("#test-console .project-header-badges");

  const btnPrevProject = document.getElementById("btn-prev-project");
  const btnNextProject = document.getElementById("btn-next-project");

  const editorWrapperEl = document.querySelector(".editor-wrapper");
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
  const btnSendInput = userInputForm?.querySelector('button[type="submit"]');

  // ==========================================================================
  // 3. ESTADO DA APLICACAO E FALLBACKS
  // ==========================================================================
  const TRACK_NAME = "2_JavaScript";
  const codeState = { html: "", css: "", js: "", jsx: "", py: "" };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  // Fallback minimo caso nao exista lista global de projetos carregada
  const FALLBACK_JS_FOLDERS = [
    "1_Variables and Strings/1_Build a Greeting Bot (Workshop)",
    "1_Variables and Strings/2_Build a JavaScript Trivia Bot (Lab)"
  ];

  let activeStepIndex = 0;
  let activeEditorTab = null;
  let activeStepEditable = true;
  let activeConsoleInputEnabled = true;
  let focusTimeoutId = null;
  let challengeFileHandle = null;

  // Estado do arrastar do indicador customizado da coluna esquerda
  let isDraggingThumb = false;
  let dragStartY = 0;
  let dragStartScrollTop = 0;

  // Elemento auxiliar escondido para medir a altura real de cada linha com wrap
  let lineMeasureEl = null;

  // ==========================================================================
  // 4. INDICADOR CUSTOMIZADO DE SCROLL (ESQUERDA, SEM SETAS)
  // ==========================================================================
  function syncStepScrollIndicator() {
    if (!stepScrollAreaEl || !stepScrollTrackEl || !stepScrollThumbEl) return;

    const { scrollTop, scrollHeight, clientHeight } = stepScrollAreaEl;
    const maxScroll = scrollHeight - clientHeight;

    if (maxScroll <= 1 || clientHeight <= 0) {
      stepScrollTrackEl.classList.remove("is-visible");
      stepScrollThumbEl.style.height = "0px";
      stepScrollThumbEl.style.transform = "translateY(0px)";
      return;
    }

    stepScrollTrackEl.classList.add("is-visible");

    const trackHeight = stepScrollTrackEl.clientHeight;
    const minThumbHeight = 28;
    const thumbHeight = Math.max(
      minThumbHeight,
      Math.min(trackHeight, (clientHeight / scrollHeight) * trackHeight)
    );
    const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
    const thumbTop = (scrollTop / maxScroll) * maxThumbTop;

    stepScrollThumbEl.style.height = `${thumbHeight}px`;
    stepScrollThumbEl.style.transform = `translateY(${thumbTop}px)`;
  }

  function setupCustomStepScrollbar() {
    if (!stepScrollAreaEl || !stepScrollTrackEl || !stepScrollThumbEl) return;

    stepScrollAreaEl.addEventListener("scroll", syncStepScrollIndicator, { passive: true });
    window.addEventListener("resize", syncStepScrollIndicator);

    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(syncStepScrollIndicator);
      ro.observe(stepScrollAreaEl);
      if (stepListEl) ro.observe(stepListEl);
    }

    stepScrollTrackEl.addEventListener("mousedown", (event) => {
      if (event.target === stepScrollThumbEl) return;
      const rect = stepScrollTrackEl.getBoundingClientRect();
      const thumbHeight = stepScrollThumbEl.offsetHeight || 28;
      const maxThumbTop = Math.max(1, rect.height - thumbHeight);
      const clickY = event.clientY - rect.top - thumbHeight / 2;
      const ratio = Math.max(0, Math.min(1, clickY / maxThumbTop));
      const maxScroll = Math.max(0, stepScrollAreaEl.scrollHeight - stepScrollAreaEl.clientHeight);
      stepScrollAreaEl.scrollTop = ratio * maxScroll;
    });

    stepScrollThumbEl.addEventListener("mousedown", (event) => {
      event.preventDefault();
      isDraggingThumb = true;
      dragStartY = event.clientY;
      dragStartScrollTop = stepScrollAreaEl.scrollTop;
      stepScrollThumbEl.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (event) => {
      if (!isDraggingThumb) return;
      const trackHeight = stepScrollTrackEl.clientHeight;
      const thumbHeight = stepScrollThumbEl.offsetHeight || 28;
      const maxThumbTop = Math.max(1, trackHeight - thumbHeight);
      const maxScroll = Math.max(0, stepScrollAreaEl.scrollHeight - stepScrollAreaEl.clientHeight);
      const deltaY = event.clientY - dragStartY;
      stepScrollAreaEl.scrollTop = dragStartScrollTop + (deltaY / maxThumbTop) * maxScroll;
    });

    window.addEventListener("mouseup", () => {
      if (!isDraggingThumb) return;
      isDraggingThumb = false;
      stepScrollThumbEl.classList.remove("is-dragging");
    });
  }

  // ==========================================================================
  // 5. UTILITARIOS DE DADOS, CAMINHO, METADADOS E NAVEGACAO
  // ==========================================================================
  function getChallengeSteps() {
    return Array.isArray(window.CHALLENGE) ? window.CHALLENGE : [];
  }

  function getChallengeStepByIndex(index) {
    const steps = getChallengeSteps();
    if (!steps.length) return null;
    return steps[Math.max(0, Math.min(index, steps.length - 1))];
  }

  function isStepEditable(stepData) {
    if (!stepData || typeof stepData.Editable !== "boolean") return true;
    return stepData.Editable;
  }

  function isConsoleInputEnabled(stepData) {
    if (!stepData) return true;
    if (typeof stepData.ConsoleInput === "boolean") return stepData.ConsoleInput;
    if (stepData.Outputs && typeof stepData.Outputs.ConsoleInput === "boolean") {
      return stepData.Outputs.ConsoleInput;
    }
    return true;
  }

  function applyConsoleInputState(enabled) {
    activeConsoleInputEnabled = Boolean(enabled);

    if (userInputEl) {
      userInputEl.disabled = !activeConsoleInputEnabled;
      userInputEl.setAttribute("aria-disabled", String(!activeConsoleInputEnabled));
      if (!activeConsoleInputEnabled) {
        userInputEl.value = "";
      }
    }

    if (btnSendInput) {
      btnSendInput.disabled = !activeConsoleInputEnabled;
      btnSendInput.classList.toggle("is-disabled-muted", !activeConsoleInputEnabled);
      btnSendInput.setAttribute("aria-disabled", String(!activeConsoleInputEnabled));
    }

    userInputForm?.classList.toggle("is-input-disabled", !activeConsoleInputEnabled);
  }

  function normalizeRelPath(raw) {
    return String(raw || "")
      .replace(/\\/g, "/")
      .replace(/^\/+|\/+$/g, "")
      .split("/")
      .filter((seg) => seg && seg !== "." && seg !== "..")
      .join("/");
  }

  function getPathSegments(rawPath) {
    if (!rawPath) return [];
    let decoded = rawPath;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      decoded = rawPath;
    }
    return decoded.split(/[?#]/)[0].replace(/\\/g, "/").split("/").filter(Boolean);
  }

  function getCurrentProjectRelPath() {
    const params = new URLSearchParams(window.location.search);
    const paramProject = normalizeRelPath(params.get("project") || "");
    if (paramProject) {
      return paramProject.startsWith(`${TRACK_NAME}/`)
        ? paramProject.slice(`${TRACK_NAME}/`.length)
        : paramProject;
    }

    const parts = getPathSegments(window.location.pathname);
    const trackIdx = parts.lastIndexOf(TRACK_NAME);
    if (trackIdx !== -1 && parts.length > trackIdx + 2) {
      return parts.slice(trackIdx + 1, -1).join("/");
    }
    return "";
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
      window.CERT_PROJECTS_DATA ||
      window.JS_PROJECTS_DATA ||
      window.CERT_2_PROJECTS_DATA ||
      window.PROJECTS_DATA ||
      []
    );
  }

  function findCurrentProjectMeta() {
    const currentRel = getCurrentProjectRelPath();
    const projects = collectProjectsList();

    const jsProjects = Array.isArray(projects)
      ? projects
          .filter((item) => {
            const fullPath = normalizeRelPath(item?.path || item?.folder || "");
            return (
              !item?.track ||
              item.track === TRACK_NAME ||
              fullPath.startsWith(`${TRACK_NAME}/`)
            );
          })
          .map((item) => {
            const fullPath = normalizeRelPath(item.path || item.folder || "");
            const relPath = fullPath.startsWith(`${TRACK_NAME}/`)
              ? fullPath.slice(`${TRACK_NAME}/`.length)
              : fullPath;
            return {
              ...item,
              relPath,
              folder: item.folder || relPath.split("/").pop() || ""
            };
          })
      : [];

    const currentFolder = currentRel.split("/").pop() || "";
    const matched =
      jsProjects.find((item) => item.relPath === currentRel) ||
      jsProjects.find((item) => item.folder === currentFolder) ||
      null;

    if (matched) {
      const siblings = jsProjects
        .filter((item) => item.module === matched.module && item.relPath)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      return { currentRel, matched, siblings };
    }

    const siblings = FALLBACK_JS_FOLDERS.map((relPath, idx) => {
      const folder = relPath.split("/").pop() || "";
      return {
        relPath,
        folder,
        title: folder.replace(/^\d+_/, "").replace(/\s*\([^)]*\)\s*$/, ""),
        kind: /\(lab\)$/i.test(folder) ? "lab" : "workshop",
        wip: null,
        order: idx + 1
      };
    });

    return { currentRel, matched: null, siblings };
  }

  function updateChallengeTitle() {
    if (!challengeTitleEl) return;
    const { currentRel, matched } = findCurrentProjectMeta();
    if (matched?.title) {
      challengeTitleEl.textContent = matched.title;
      return;
    }
    const folderName = currentRel.split("/").pop() || "";
    const normalized = folderName
      .replace(/^\d+[_\-\s]+/, "")
      .replace(/\s*\([^)]*\)\s*$/, "")
      .replace(/[_-]+/g, " ")
      .trim();
    challengeTitleEl.textContent = normalized || "Editor JavaScript";
  }

  function renderProjectBadges() {
    if (!badgesContainerEl) return;
    const { currentRel, matched } = findCurrentProjectMeta();
    badgesContainerEl.replaceChildren();

    const kindRaw =
      matched?.kind ||
      (/\(lab\)$/i.test(currentRel) ? "lab" : /\(workshop\)$/i.test(currentRel) ? "workshop" : "");

    if (kindRaw === "workshop" || kindRaw === "lab") {
      const kindBadge = document.createElement("span");
      kindBadge.className = `project-badge project-badge--${kindRaw}`;
      kindBadge.textContent = kindRaw === "lab" ? "Lab" : "Workshop";
      badgesContainerEl.appendChild(kindBadge);
    }

    if (typeof matched?.wip === "boolean") {
      const statusBadge = document.createElement("span");
      statusBadge.className = `project-badge ${
        matched.wip ? "project-badge--wip" : "project-badge--done"
      }`;
      statusBadge.textContent = matched.wip ? "Em desenvolvimento" : "Concluido";
      badgesContainerEl.appendChild(statusBadge);
    }
  }

  function setNavButtonState(btn, targetRelPath, label) {
    if (!btn) return;
    const enabled = Boolean(targetRelPath);
    btn.disabled = !enabled;
    btn.classList.toggle("is-disabled-muted", !enabled);
    btn.setAttribute("aria-disabled", String(!enabled));
    btn.dataset.targetProject = targetRelPath || "";
    btn.title = enabled ? `${label}: ${targetRelPath}` : `${label} indisponivel`;
  }

  function setupProjectNavigation() {
    const { currentRel, siblings } = findCurrentProjectMeta();
    const currentFolder = currentRel.split("/").pop() || "";
    const currentIndex = siblings.findIndex(
      (item) => item.relPath === currentRel || item.folder === currentFolder
    );

    if (currentIndex === -1) {
      setNavButtonState(btnPrevProject, "", "Anterior");
      setNavButtonState(btnNextProject, "", "Proximo");
      return;
    }

    setNavButtonState(btnPrevProject, siblings[currentIndex - 1]?.relPath || "", "Anterior");
    setNavButtonState(btnNextProject, siblings[currentIndex + 1]?.relPath || "", "Proximo");
  }

  function navigateToProject(relPath) {
    if (!relPath) return;
    const params = new URLSearchParams();
    params.set("project", relPath);
    window.location.href = `./index.html?${params.toString()}`;
  }

  btnPrevProject?.addEventListener("click", () => {
    if (!btnPrevProject.disabled) navigateToProject(btnPrevProject.dataset.targetProject);
  });

  btnNextProject?.addEventListener("click", () => {
    if (!btnNextProject.disabled) navigateToProject(btnNextProject.dataset.targetProject);
  });

  // ==========================================================================
  // 6. CONSTRUCAO DA SOLUCAO ACUMULADA E CALCULO DE DELTA (1 ENTRADA / LINHA)
  // ==========================================================================
  function extractEditorsSolutions(stepObj) {
    const sol = stepObj?.Solutions;
    if (!sol || typeof sol !== "object") return {};
    if (sol.Editors && typeof sol.Editors === "object") return sol.Editors;
    return sol;
  }

  function applyEditorSolutionEntry(lines, entry) {
    if (entry === null || entry === undefined || entry === "") return;

    if (typeof entry === "string") {
      lines.length = 0;
      entry.replace(/\r\n/g, "\n").split("\n").forEach((l) => lines.push(l));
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
        while (lines.length <= idx) lines.push("");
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

  function buildCodeStateUpToStep(targetIndex) {
    const steps = getChallengeSteps();
    const keys = ["HTML", "CSS", "JS", "JSX", "PY"];
    const lineBuffers = { html: [], css: [], js: [], jsx: [], py: [] };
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

  function computeStepDeltaEntries(stepIndex, editorKey, currentCode) {
    const lower = String(editorKey || "js").toLowerCase();
    const prevState = stepIndex > 0 ? buildCodeStateUpToStep(stepIndex - 1) : {
      html: "", css: "", js: "", jsx: "", py: ""
    };

    const prevLines = String(prevState[lower] ?? "").replace(/\r\n/g, "\n").split("\n");
    const currLines = String(currentCode ?? "").replace(/\r\n/g, "\n").split("\n");
    const baseLines = prevState[lower].trim().length > 0 ? prevLines : [];

    let startIdx = 0;
    const minLen = Math.min(baseLines.length, currLines.length);
    while (startIdx < minLen && baseLines[startIdx] === currLines[startIdx]) {
      startIdx += 1;
    }

    let endIdx = currLines.length - 1;
    let baseEndIdx = baseLines.length - 1;
    while (
      endIdx >= startIdx &&
      baseEndIdx >= startIdx &&
      currLines[endIdx] === baseLines[baseEndIdx]
    ) {
      endIdx -= 1;
      baseEndIdx -= 1;
    }

    if (startIdx > endIdx) {
      return [{ line: String(Math.max(1, currLines.length)), value: "" }];
    }

    const entries = [];
    for (let i = startIdx; i <= endIdx; i += 1) {
      entries.push({
        line: String(i + 1),
        value: currLines[i]
      });
    }
    return entries;
  }

  // ==========================================================================
  // 7. GUARDAR SOLUCAO (1 ENTRADA POR LINHA) EM challenge-data.js
  // ==========================================================================
  function setSaveStatus(message, kind = "") {
    if (!saveSolutionStatusEl) return;
    saveSolutionStatusEl.textContent = message;
    saveSolutionStatusEl.classList.remove("is-ok", "is-error");
    if (kind) saveSolutionStatusEl.classList.add(kind);
  }

  function escapeJsString(value) {
    return String(value ?? "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n");
  }

  function formatEditorSolutionLiteral(entries, indent = "          ") {
    const safeEntries = Array.isArray(entries) && entries.length
      ? entries
      : [{ line: "1", value: "" }];

    if (safeEntries.length === 1) {
      const e = safeEntries[0];
      return `{ line: "${escapeJsString(e.line)}", value: "${escapeJsString(e.value)}" }`;
    }

    const items = safeEntries.map(
      (e) => `${indent}  { line: "${escapeJsString(e.line)}", value: "${escapeJsString(e.value)}" }`
    );
    return `[\n${items.join(",\n")}\n${indent}]`;
  }

  function updateChallengeSourceForStep(source, stepLabel, editorKey, entries) {
    const escapedStep = stepLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const literal = formatEditorSolutionLiteral(entries);
    const replacement = `${editorKey}: ${literal}`;
    const pattern = new RegExp(
      `(Step:\\s*["']${escapedStep}["'][\\s\\S]*?Solutions\\s*:\\s*\\{[\\s\\S]*?Editors\\s*:\\s*\\{[\\s\\S]*?)${editorKey}\\s*:\\s*(?:\\{[\\s\\S]*?\\}|\\[[\\s\\S]*?\\])`
    );

    if (!pattern.test(source)) {
      throw new Error(`Nao encontrei Solutions.Editors.${editorKey} no Step ${stepLabel}.`);
    }
    return source.replace(pattern, `$1${replacement}`);
  }

  function triggerDownload(filename, content) {
    const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function saveCurrentStepSolution() {
    if (!activeStepEditable) return;

    syncCodeStateFromEditor();

    const stepData = getChallengeStepByIndex(activeStepIndex);
    if (!stepData) {
      setSaveStatus("Sem dados de desafio carregados.", "is-error");
      return;
    }

    const stepLabel = String(stepData.Step ?? activeStepIndex + 1);
    const tabKey = (activeEditorTab || "js").toUpperCase();
    const currentCode = codeState[activeEditorTab || "js"] ?? "";
    const entries = computeStepDeltaEntries(activeStepIndex, tabKey, currentCode);
    const projectRel = getCurrentProjectRelPath();

    stepData.Solutions = stepData.Solutions || {};
    stepData.Solutions.Editors = stepData.Solutions.Editors || {};
    stepData.Solutions.Editors[tabKey] = entries.length === 1 ? entries[0] : entries;

    const lineSummary =
      entries.length === 1
        ? `linha ${entries[0].line}`
        : `linhas ${entries[0].line}-${entries[entries.length - 1].line}`;

    setSaveStatus(`A guardar Step ${stepLabel} (${tabKey}, ${lineSummary})...`);

    try {
      const res = await fetch("/api/save-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project: projectRel,
          step: stepLabel,
          editor: tabKey,
          entries
        })
      });
      if (res.ok) {
        setSaveStatus(`Guardado no servidor (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
        return;
      }
    } catch {
      // Sem servidor local; segue para File System Access API
    }

    if ("showOpenFilePicker" in window) {
      try {
        if (!challengeFileHandle) {
          const [handle] = await window.showOpenFilePicker({
            types: [{ description: "JavaScript", accept: { "text/javascript": [".js"] } }]
          });
          challengeFileHandle = handle;
        }

        const file = await challengeFileHandle.getFile();
        const updatedText = updateChallengeSourceForStep(
          await file.text(),
          stepLabel,
          tabKey,
          entries
        );

        const writable = await challengeFileHandle.createWritable();
        await writable.write(updatedText);
        await writable.close();

        setSaveStatus(
          `Guardado em ${challengeFileHandle.name} (Step ${stepLabel}, ${lineSummary}).`,
          "is-ok"
        );
        return;
      } catch (err) {
        if (err.name === "AbortError") {
          setSaveStatus("Selecao de ficheiro cancelada.");
          return;
        }
        setSaveStatus(`Erro ao gravar: ${err.message}`, "is-error");
        return;
      }
    }

    if (window.CHALLENGE_RAW_SOURCE) {
      const updated = updateChallengeSourceForStep(
        String(window.CHALLENGE_RAW_SOURCE),
        stepLabel,
        tabKey,
        entries
      );
      triggerDownload("challenge-data.js", updated);
      setSaveStatus(`Transferido challenge-data.js (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
      return;
    }

    setSaveStatus("Browser sem escrita direta; use Chrome/Edge ou servidor local.", "is-error");
  }

  btnSaveSolution?.addEventListener("click", saveCurrentStepSolution);

  // ==========================================================================
  // 8. RENDERIZACAO DA COLUNA ESQUERDA (PICKER + ENUNCIADO)
  // ==========================================================================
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

  function renderDescriptionNodes(description = "") {
    const fragment = document.createDocumentFragment();
    const blocks = String(description).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const codeLineRx =
      /^(<\/?[a-z0-9]+[^>]*>|Welcome to freeCodeCamp|Full-Stack Curriculum|Learn the skills to become a full-stack developer|Introduction to JavaScript|JavaScript adds interactivity to a webpage)$/i;

    blocks.forEach((block) => {
      if (block.split("\n").length === 1 && codeLineRx.test(block)) {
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

    if (stepScrollAreaEl) stepScrollAreaEl.scrollTop = 0;
    requestAnimationFrame(syncStepScrollIndicator);
  }

  // ==========================================================================
  // 9. ESTADO DO EDITOR (EDICAO POR STEP, LINHAS COM WRAP E SEPARADORES)
  // ==========================================================================
  function ensureLineMeasureElement() {
    if (!editorTextarea || !editorWrapperEl) return null;
    if (!lineMeasureEl) {
      lineMeasureEl = document.createElement("div");
      lineMeasureEl.setAttribute("aria-hidden", "true");
      lineMeasureEl.style.position = "absolute";
      lineMeasureEl.style.visibility = "hidden";
      lineMeasureEl.style.pointerEvents = "none";
      lineMeasureEl.style.zIndex = "-1";
      lineMeasureEl.style.whiteSpace = "pre-wrap";
      lineMeasureEl.style.overflowWrap = "anywhere";
      lineMeasureEl.style.wordBreak = "break-word";
      lineMeasureEl.style.boxSizing = "border-box";
      editorWrapperEl.appendChild(lineMeasureEl);
    }

    const cs = getComputedStyle(editorTextarea);
    const innerWidth = Math.max(
      40,
      editorTextarea.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    );

    lineMeasureEl.style.width = `${innerWidth}px`;
    lineMeasureEl.style.fontFamily = cs.fontFamily;
    lineMeasureEl.style.fontSize = cs.fontSize;
    lineMeasureEl.style.lineHeight = cs.lineHeight;
    lineMeasureEl.style.tabSize = cs.tabSize;
    return lineMeasureEl;
  }

  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;

    const measureEl = ensureLineMeasureElement();
    const cs = getComputedStyle(editorTextarea);
    const fallbackLineHeight = parseFloat(cs.lineHeight) || 19.68;
    const lines = editorTextarea.value.split("\n");

    lineNumbersEl.style.paddingTop = cs.paddingTop;
    lineNumbersEl.style.paddingBottom = cs.paddingBottom;

    const fragment = document.createDocumentFragment();

    lines.forEach((lineText, idx) => {
      let rowHeight = fallbackLineHeight;

      if (measureEl) {
        measureEl.textContent = lineText.length ? lineText : " ";
        const measured = measureEl.getBoundingClientRect().height;
        if (measured > 0) rowHeight = measured;
      }

      const row = document.createElement("div");
      row.className = "line-number-row";
      row.style.height = `${rowHeight}px`;
      row.style.lineHeight = cs.lineHeight;
      row.textContent = String(idx + 1);
      fragment.appendChild(row);
    });

    lineNumbersEl.replaceChildren(fragment);
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  }

  function applySaveBarEditableState(editable) {
    const canSave = Boolean(editable);
    if (stepSaveBarEl) {
      stepSaveBarEl.hidden = !canSave;
    }
    if (btnSaveSolution) {
      btnSaveSolution.disabled = !canSave;
    }
    if (!canSave) {
      setSaveStatus("");
    }
    requestAnimationFrame(syncStepScrollIndicator);
  }

  function applyEditorEditableState(editable) {
    activeStepEditable = Boolean(editable);
    const readOnly = !activeStepEditable;

    if (editorTextarea) {
      editorTextarea.readOnly = readOnly;
      editorTextarea.setAttribute("aria-readonly", String(readOnly));
    }
    editorWrapperEl?.classList.toggle("is-readonly", readOnly);
    applySaveBarEditableState(activeStepEditable);
  }

  function focusOutputPane() {
    if (!outputPaneEl) return;
    outputPaneEl.classList.remove("is-focused");
    void outputPaneEl.offsetWidth;
    outputPaneEl.classList.add("is-focused");
    clearTimeout(focusTimeoutId);
    focusTimeoutId = setTimeout(() => outputPaneEl.classList.remove("is-focused"), 900);
  }

  function syncCodeStateFromEditor() {
    if (!activeStepEditable) return;
    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }
  }

  function isOutputTabAvailable(tabName) {
    const btn = outputTabs.find((el) => el.dataset.outputTab === tabName);
    return Boolean(btn && !btn.hidden);
  }

  function syncRunButtonState(editorsCfg = {}) {
    if (!btnRun) return;
    const usesExecutableEditor = Boolean(editorsCfg.JS || editorsCfg.JSX || editorsCfg.PY);
    btnRun.disabled = !usesExecutableEditor;
    btnRun.classList.toggle("is-disabled-muted", !usesExecutableEditor);
    btnRun.setAttribute("aria-disabled", String(!usesExecutableEditor));
  }

  function switchEditorTab(tab) {
    const visibleTabs = editorTabs.filter((btn) => !btn.hidden);
    if (!visibleTabs.length) return;

    const targetBtn = visibleTabs.find((btn) => btn.dataset.editorTab === tab) || visibleTabs[0];
    const targetTab = targetBtn.dataset.editorTab;

    syncCodeStateFromEditor();
    activeEditorTab = targetTab;

    editorTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.editorTab === targetTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    if (activeEditorLabel) activeEditorLabel.textContent = editorLabels[targetTab] || "Editor";
    if (editorTextarea) {
      editorTextarea.value = codeState[targetTab] ?? "";
      editorTextarea.scrollTop = 0;
    }
    requestAnimationFrame(updateLineNumbers);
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

    const targetBtn = visibleTabs.find((btn) => btn.dataset.outputTab === tab) || visibleTabs[0];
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
    applyConsoleInputState(activeConsoleInputEnabled);
    if (activeOutputLabel) activeOutputLabel.textContent = isConsole ? "Console" : "Preview";
  }

  function applyStepConfig(index) {
    const steps = getChallengeSteps();
    if (!steps.length) {
      renderCurrentChallengeStep(
        { Step: "1", Description: "Nao foi possivel carregar o `challenge-data.js`." },
        0
      );
      applyEditorEditableState(false);
      applyConsoleInputState(false);
      syncRunButtonState({});
      return;
    }

    activeStepIndex = Math.max(0, Math.min(index, steps.length - 1));
    const stepData = getChallengeStepByIndex(activeStepIndex);
    const built = buildCodeStateUpToStep(activeStepIndex);

    codeState.html = built.html;
    codeState.css = built.css;
    codeState.js = built.js;
    codeState.jsx = built.jsx;
    codeState.py = built.py;

    renderStepPicker();
    renderCurrentChallengeStep(stepData, activeStepIndex);
    applyEditorEditableState(isStepEditable(stepData));
    applyConsoleInputState(isConsoleInputEnabled(stepData));
    setSaveStatus("");

    const editorsCfg = stepData?.Editors || {};
    const outputsCfg = stepData?.Outputs || {};

    const editorMap = {
      html: Boolean(editorsCfg.HTML),
      css: Boolean(editorsCfg.CSS),
      js: Boolean(editorsCfg.JS),
      jsx: Boolean(editorsCfg.JSX),
      py: Boolean(editorsCfg.PY)
    };
    const lockSingleEditorTab = Object.values(editorMap).filter(Boolean).length === 1;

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
    const lockSingleOutputTab = Object.values(outputMap).filter(Boolean).length === 1;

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
    switchOutputTab(firstEnabledOutput ? firstEnabledOutput.dataset.outputTab : "");
    syncRunButtonState(editorsCfg);
  }

  function goToStep(index) {
    applyStepConfig(index);
    runCode({ shouldFocusOutput: false });
  }

  // ==========================================================================
  // 10. EVENTOS DO EDITOR, CONSOLE E EXECUCAO ISOLADA
  // ==========================================================================
  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    editorTextarea.addEventListener("input", () => {
      if (!activeStepEditable) return;
      syncCodeStateFromEditor();
      updateLineNumbers();
    });

    editorTextarea.addEventListener("keydown", (event) => {
      if (!activeStepEditable || event.key !== "Tab") return;
      event.preventDefault();
      const start = editorTextarea.selectionStart;
      const end = editorTextarea.selectionEnd;
      editorTextarea.value =
        editorTextarea.value.slice(0, start) + "  " + editorTextarea.value.slice(end);
      editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
      syncCodeStateFromEditor();
      updateLineNumbers();
    });

    if (typeof ResizeObserver === "function") {
      const editorRo = new ResizeObserver(() => updateLineNumbers());
      editorRo.observe(editorTextarea);
    }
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
      if (isOutputTabAvailable("console")) switchOutputTab("console");
      focusOutputPane();
    }
  });

  function jsInteractsWithUser(code) {
    return /\b(console\.(log|warn|error|info|table|dir)|prompt|confirm|alert|readline)\s*\(/i.test(code);
  }

  function validateActiveCode(tab, code) {
    if (tab === "jsx" || tab === "py") return { ok: false };
    if (tab === "js" && String(code).trim()) {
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

    const currentTab = activeEditorTab || "js";
    const currentCode = codeState[currentTab] ?? "";

    if (currentTab === "jsx" || currentTab === "py") {
      if (String(currentCode).trim()) {
        appendLog(
          "warn",
          `Nota: o preview executa HTML, CSS e JS puro (${currentTab.toUpperCase()} nao e compilado aqui).`
        );
      }
      if (shouldFocusOutput) {
        if (isOutputTabAvailable("console")) switchOutputTab("console");
        focusOutputPane();
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    if (!validateActiveCode(currentTab, currentCode).ok) {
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
            const result = new Function(data.code)();
            if (result !== undefined) send("result", ["<- " + formatArg(result)]);
          } catch (err) {
            send("error", [String(err)]);
          }
        });
      })();
    `;

    const safeCss = (codeState.css || "").replace(/<\/style>/gi, "<\\/style>");
    const safeHtml = codeState.html || "";
    const safeJs = (codeState.js || "").replace(/<\/script>/gi, "<\\/script>");

    const styleBlock = safeCss ? `<style>${safeCss}</style>` : "";
    const userScriptBlock = safeJs
      ? `<script>try { ${safeJs} } catch (err) { console.error(String(err)); }<\/script>`
      : "";

    previewFrame.srcdoc = [
      `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" />${styleBlock}</head><body>`,
      safeHtml,
      `<script>${bridgeScript}<\/script>`,
      userScriptBlock,
      `</body></html>`
    ].join("");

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
      if (!activeConsoleInputEnabled) return;
      const command = userInputEl.value.trim();
      if (!command) return;
      appendLog("cmd", `> ${command}`);
      previewFrame?.contentWindow?.postMessage({ target: "playground-eval", code: command }, "*");
      userInputEl.value = "";
    });
  }

  // ==========================================================================
  // 11. INICIALIZACAO
  // ==========================================================================
  async function initEditor() {
    setupCustomStepScrollbar();

    if (window.CHALLENGE_DATA_READY && typeof window.CHALLENGE_DATA_READY.then === "function") {
      try {
        await window.CHALLENGE_DATA_READY;
      } catch {
        // Continua com fallback
      }
    }

    updateChallengeTitle();
    renderProjectBadges();
    setupProjectNavigation();
    applyStepConfig(0);
    runCode({ shouldFocusOutput: false });
  }

  initEditor();
});