// Ficheiro: Certifications/2_JavaScript/Painel/script.js
// Finalidade: Motor do editor em 2 colunas para a faixa 2_JavaScript.
// Comportamento:
//   - Abre sempre no ultimo step e reconstroi o codigo/consola acumulado ao navegar entre steps.
//   - Fora do ultimo step, esconde o contador BP x/y, desativa a navegacao por BP e remove cores verdes.
//   - Delega a logica de breakpoints (console.* e destaque na consola) ao modulo ./BP.js.

document.addEventListener("DOMContentLoaded", () => {
  // ==================== Tema ====================
  // Sincroniza o botao de alternancia de tema com a classe `dark-mode` no <body>.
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

  // ==================== Referencias DOM ====================
  const headerContextEl = document.querySelector(".header-context");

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

  const bpStatusEl = document.getElementById("bp-status");
  const btnBpPrev = document.getElementById("btn-bp-prev");
  const btnBpNext = document.getElementById("btn-bp-next");
  const btnClear = document.getElementById("btn-clear");

  const userInputForm = document.getElementById("user-input-form");
  const userInputEl = document.getElementById("user-input");
  const btnSendInput = userInputForm?.querySelector('button[type="submit"]');

  // ==================== Estado ====================
  const TRACK_NAME = "2_JavaScript";
  // Buffers de codigo por linguagem para o step atual.
  const codeState = { html: "", css: "", js: "", jsx: "", py: "" };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  // Fallback local caso o catalogo de projetos nao esteja disponivel.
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

  // Estado dos breakpoints (apenas ativos no ultimo step).
  let breakpointsList = [];
  let activeBreakpointIdx = -1;
  const bpLogState = { logCounter: 0 };

  // Fila sequencial para evitar corridas ao recarregar o iframe.
  let currentRunId = 0;
  let runQueue = Promise.resolve();

  // Estado do arrasto da barra de scroll customizada dos steps.
  let isDraggingThumb = false;
  let dragStartY = 0;
  let dragStartScrollTop = 0;
  let lineMeasureEl = null;

  function getLastStepIndex() {
    const steps = getChallengeSteps();
    return steps.length > 0 ? steps.length - 1 : 0;
  }

  function isLastStepActive() {
    return activeStepIndex === getLastStepIndex();
  }

  function getActiveBreakpoint() {
    if (!isLastStepActive() || activeBreakpointIdx < 0) return null;
    return breakpointsList[activeBreakpointIdx] || null;
  }

  // ==================== Scroll customizado ====================
  // Mantem o polegar customizado sincronizado com a area de enunciado.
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
    const thumbHeight = Math.max(28, Math.min(trackHeight, (clientHeight / scrollHeight) * trackHeight));
    const maxThumbTop = Math.max(0, trackHeight - thumbHeight);
    stepScrollThumbEl.style.height = `${thumbHeight}px`;
    stepScrollThumbEl.style.transform = `translateY(${(scrollTop / maxScroll) * maxThumbTop}px)`;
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
      const ratio = Math.max(0, Math.min(1, (event.clientY - rect.top - thumbHeight / 2) / maxThumbTop));
      stepScrollAreaEl.scrollTop = ratio * Math.max(0, stepScrollAreaEl.scrollHeight - stepScrollAreaEl.clientHeight);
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
      stepScrollAreaEl.scrollTop = dragStartScrollTop + ((event.clientY - dragStartY) / maxThumbTop) * maxScroll;
    });
    window.addEventListener("mouseup", () => {
      if (!isDraggingThumb) return;
      isDraggingThumb = false;
      stepScrollThumbEl.classList.remove("is-dragging");
    });
  }

  // ==================== Dados e caminhos ====================
  function getChallengeSteps() {
    return Array.isArray(window.CHALLENGE) ? window.CHALLENGE : [];
  }

  function getChallengeStepByIndex(index) {
    const steps = getChallengeSteps();
    if (!steps.length) return null;
    return steps[Math.max(0, Math.min(index, steps.length - 1))];
  }

  function isStepEditable(stepData) {
    return !stepData || typeof stepData.Editable !== "boolean" ? true : stepData.Editable;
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
      if (!activeConsoleInputEnabled) userInputEl.value = "";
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
    try {
      return decodeURIComponent(rawPath).split(/[?#]/)[0].replace(/\\/g, "/").split("/").filter(Boolean);
    } catch {
      return rawPath.split(/[?#]/)[0].replace(/\\/g, "/").split("/").filter(Boolean);
    }
  }

  function formatSegmentLabel(segment) {
    return decodeURIComponent(String(segment || ""))
      .replace(/\s*\([^)]*\)\s*$/, "")
      .replace(/^\d+[_\-\s]+/, "")
      .replace(/[_-]+/g, " ")
      .trim();
  }

  function getCurrentProjectRelPath() {
    const params = new URLSearchParams(window.location.search);
    const paramProject = normalizeRelPath(params.get("project") || "");
    if (paramProject) {
      return paramProject.startsWith(`${TRACK_NAME}/`) ? paramProject.slice(`${TRACK_NAME}/`.length) : paramProject;
    }
    const parts = getPathSegments(window.location.pathname);
    const trackIdx = parts.lastIndexOf(TRACK_NAME);
    if (trackIdx !== -1 && parts.length > trackIdx + 2) {
      return parts.slice(trackIdx + 1, -1).join("/");
    }
    return "";
  }

  // Carrega scripts em serie para respeitar dependencias de dados.
  function loadScriptSequential(urls) {
    const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
    const tryIndex = (idx) =>
      new Promise((resolve) => {
        if (idx >= list.length) return resolve(false);
        const script = document.createElement("script");
        script.src = list[idx];
        script.async = false;
        script.onload = () => resolve(true);
        script.onerror = () => {
          script.remove();
          resolve(tryIndex(idx + 1));
        };
        document.head.appendChild(script);
      });
    return tryIndex(0);
  }

  async function loadProjectAssets() {
    const relProject = getCurrentProjectRelPath();
    const encodedProject = relProject ? relProject.split("/").map(encodeURIComponent).join("/") : "";
    await loadScriptSequential(["../projects-data.js"]);
    if (encodedProject) {
      await loadScriptSequential([
        `../${encodedProject}/project-data.js`,
        `../${encodedProject}/challenge-data.js`
      ]);
    }
    if (window.CHALLENGE_DATA_READY && typeof window.CHALLENGE_DATA_READY.then === "function") {
      try {
        await window.CHALLENGE_DATA_READY;
      } catch {
        // Ignora rejeicao externa.
      }
    }
  }

  function collectProjectsList() {
    const allData = window.ALL_Data;
    if (allData && typeof allData === "object") {
      return [
        ...(Array.isArray(allData.CERTIFICATIONS_ALL_PROJECTS_DATA) ? allData.CERTIFICATIONS_ALL_PROJECTS_DATA : []),
        ...(Array.isArray(allData.LEGACY_ALL_PROJECTS_DATA) ? allData.LEGACY_ALL_PROJECTS_DATA : [])
      ];
    }
    return window.CERT_PROJECTS_DATA || window.JS_PROJECTS_DATA || window.CERT_2_PROJECTS_DATA || window.PROJECTS_DATA || [];
  }

  function findCurrentProjectMeta() {
    const currentRel = getCurrentProjectRelPath();
    const projects = collectProjectsList();
    const jsProjects = Array.isArray(projects)
      ? projects
          .filter((item) => {
            const fullPath = normalizeRelPath(item?.path || item?.folder || "");
            return !item?.track || item.track === TRACK_NAME || fullPath.startsWith(`${TRACK_NAME}/`);
          })
          .map((item) => {
            const fullPath = normalizeRelPath(item.path || item.folder || "");
            const relPath = fullPath.startsWith(`${TRACK_NAME}/`) ? fullPath.slice(`${TRACK_NAME}/`.length) : fullPath;
            return { ...item, relPath, folder: item.folder || relPath.split("/").pop() || "" };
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

  function deriveHeaderContext() {
    const params = new URLSearchParams(window.location.search);
    const rawParam = normalizeRelPath(params.get("project") || "");
    const { currentRel, matched } = findCurrentProjectMeta();
    const sourcePath = normalizeRelPath(window.CHALLENGE_PATH || matched?.path || rawParam || currentRel || "");
    const parts = sourcePath.split("/").filter(Boolean);
    const certIdx = parts.indexOf("Certifications");
    const relParts = certIdx !== -1 ? parts.slice(certIdx + 1) : parts;

    const startsWithTrack = relParts[0] && /^2_JavaScript$/i.test(relParts[0]);
    const rawCert = startsWithTrack ? relParts[0] : matched?.certification || TRACK_NAME;
    const rawArea = startsWithTrack ? relParts[1] || "" : relParts[0] || matched?.module || "";

    const certLabel = formatSegmentLabel(rawCert);
    const areaLabel = formatSegmentLabel(rawArea);
    return certLabel && areaLabel ? `${certLabel} · ${areaLabel}` : `${formatSegmentLabel(TRACK_NAME)} · ${areaLabel || certLabel}`;
  }

  function updateHeaderContext() {
    const label = deriveHeaderContext();
    if (headerContextEl) headerContextEl.textContent = label;
    document.title = `${label} — freeCodeCamp`;
  }

  function updateChallengeTitle() {
    if (!challengeTitleEl) return;
    const { currentRel, matched } = findCurrentProjectMeta();
    if (matched?.title) {
      challengeTitleEl.textContent = matched.title;
      return;
    }
    challengeTitleEl.textContent = formatSegmentLabel(currentRel.split("/").pop() || "") || "Editor JavaScript";
  }

  function renderProjectBadges() {
    if (!badgesContainerEl) return;
    const { currentRel, matched } = findCurrentProjectMeta();
    badgesContainerEl.replaceChildren();
    const kindRaw = matched?.kind || (/\(lab\)$/i.test(currentRel) ? "lab" : /\(workshop\)$/i.test(currentRel) ? "workshop" : "");
    if (kindRaw === "workshop" || kindRaw === "lab") {
      const kindBadge = document.createElement("span");
      kindBadge.className = `project-badge project-badge--${kindRaw}`;
      kindBadge.textContent = kindRaw === "lab" ? "Lab" : "Workshop";
      badgesContainerEl.appendChild(kindBadge);
    }
    if (typeof matched?.wip === "boolean") {
      const statusBadge = document.createElement("span");
      statusBadge.className = `project-badge ${matched.wip ? "project-badge--wip" : "project-badge--done"}`;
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
    const currentIndex = siblings.findIndex((item) => item.relPath === currentRel || item.folder === currentFolder);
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

  // ==================== Acumulacao e guardar ====================
  function extractEditorsSolutions(stepObj) {
    const sol = stepObj?.Solutions;
    if (!sol || typeof sol !== "object") return {};
    return sol.Editors && typeof sol.Editors === "object" ? sol.Editors : sol;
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

  // Reconstrói o estado acumulado de codigo desde o step 0 ate `targetIndex`.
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
        if (entry !== undefined && entry !== "") applyEditorSolutionEntry(lineBuffers[lower], entry);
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
    const prevState = stepIndex > 0 ? buildCodeStateUpToStep(stepIndex - 1) : { html: "", css: "", js: "", jsx: "", py: "" };
    const prevLines = String(prevState[lower] ?? "").replace(/\r\n/g, "\n").split("\n");
    const currLines = String(currentCode ?? "").replace(/\r\n/g, "\n").split("\n");
    const baseLines = prevState[lower].trim().length > 0 ? prevLines : [];
    let startIdx = 0;
    const minLen = Math.min(baseLines.length, currLines.length);
    while (startIdx < minLen && baseLines[startIdx] === currLines[startIdx]) startIdx += 1;
    let endIdx = currLines.length - 1;
    let baseEndIdx = baseLines.length - 1;
    while (endIdx >= startIdx && baseEndIdx >= startIdx && currLines[endIdx] === baseLines[baseEndIdx]) {
      endIdx -= 1;
      baseEndIdx -= 1;
    }
    if (startIdx > endIdx) return [{ line: String(Math.max(1, currLines.length)), value: "" }];
    const entries = [];
    for (let i = startIdx; i <= endIdx; i += 1) entries.push({ line: String(i + 1), value: currLines[i] });
    return entries;
  }

  function setSaveStatus(message, kind = "") {
    if (!saveSolutionStatusEl) return;
    saveSolutionStatusEl.textContent = message;
    saveSolutionStatusEl.classList.remove("is-ok", "is-error");
    if (kind) saveSolutionStatusEl.classList.add(kind);
  }

  function escapeJsString(value) {
    return String(value ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n");
  }

  function formatEditorSolutionLiteral(entries, indent = "          ") {
    const safeEntries = Array.isArray(entries) && entries.length ? entries : [{ line: "1", value: "" }];
    if (safeEntries.length === 1) {
      const e = safeEntries[0];
      return `{ line: "${escapeJsString(e.line)}", value: "${escapeJsString(e.value)}" }`;
    }
    const items = safeEntries.map((e) => `${indent}  { line: "${escapeJsString(e.line)}", value: "${escapeJsString(e.value)}" }`);
    return `[\n${items.join(",\n")}\n${indent}]`;
  }

  function updateChallengeSourceForStep(source, stepLabel, editorKey, entries) {
    const escapedStep = stepLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const literal = formatEditorSolutionLiteral(entries);
    const pattern = new RegExp(
      `(Step:\\s*["']${escapedStep}["'][\\s\\S]*?Solutions\\s*:\\s*\\{[\\s\\S]*?Editors\\s*:\\s*\\{[\\s\\S]*?)${editorKey}\\s*:\\s*(?:\\{[\\s\\S]*?\\}|\\[[\\s\\S]*?\\])`
    );
    if (!pattern.test(source)) throw new Error(`Nao encontrei Solutions.Editors.${editorKey} no Step ${stepLabel}.`);
    return source.replace(pattern, `$1${editorKey}: ${literal}`);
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
    const lineSummary = entries.length === 1 ? `linha ${entries[0].line}` : `linhas ${entries[0].line}-${entries[entries.length - 1].line}`;
    setSaveStatus(`A guardar Step ${stepLabel} (${tabKey}, ${lineSummary})...`);

    // 1) Tenta gravacao via servidor local.
    try {
      const res = await fetch("/api/save-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: projectRel, step: stepLabel, editor: tabKey, entries })
      });
      if (res.ok) {
        setSaveStatus(`Guardado no servidor (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
        return;
      }
    } catch {
      // Sem servidor local.
    }

    // 2) Fallback para File System Access API (Chromium).
    if ("showOpenFilePicker" in window) {
      try {
        if (!challengeFileHandle) {
          const [handle] = await window.showOpenFilePicker({
            types: [{ description: "JavaScript", accept: { "text/javascript": [".js"] } }]
          });
          challengeFileHandle = handle;
        }
        const file = await challengeFileHandle.getFile();
        const updatedText = updateChallengeSourceForStep(await file.text(), stepLabel, tabKey, entries);
        const writable = await challengeFileHandle.createWritable();
        await writable.write(updatedText);
        await writable.close();
        setSaveStatus(`Guardado em ${challengeFileHandle.name} (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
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

    // 3) Ultimo recurso: transferencia do ficheiro atualizado.
    if (window.CHALLENGE_RAW_SOURCE) {
      triggerDownload("project-data.js", updateChallengeSourceForStep(String(window.CHALLENGE_RAW_SOURCE), stepLabel, tabKey, entries));
      setSaveStatus(`Transferido project-data.js (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
      return;
    }
    setSaveStatus("Browser sem escrita direta; use Chrome/Edge ou servidor local.", "is-error");
  }

  btnSaveSolution?.addEventListener("click", saveCurrentStepSolution);

  // ==================== Enunciado e steps ====================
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
      btn.addEventListener("click", () => void goToStep(idx));
      stepPickerEl.appendChild(btn);
    });
  }

  function renderDescriptionNodes(description = "") {
    const fragment = document.createDocumentFragment();
    const blocks = String(description).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    const codeLineRx = /^(<\/?[a-z0-9]+[^>]*>|Welcome to freeCodeCamp|Full-Stack Curriculum|Learn the skills to become a full-stack developer|Introduction to JavaScript|JavaScript adds interactivity to a webpage)$/i;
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

  // ==================== Breakpoints (delegados a ./BP.js) ====================
  function buildCodeBreakpoints() {
    const bpApi = window.ChallengeBP;
    if (!bpApi || typeof bpApi.buildCodeBreakpoints !== "function") return [];
    return bpApi.buildCodeBreakpoints(codeState[activeEditorTab || "js"], activeEditorTab);
  }

  // Atualiza contador BP x/y, botoes Anterior/Proximo, consola e numeracao de linhas.
  function updateBreakpointUi() {
    const onLast = isLastStepActive();
    const total = breakpointsList.length;
    const current = onLast && activeBreakpointIdx >= 0 ? activeBreakpointIdx + 1 : 0;

    if (bpStatusEl) {
      bpStatusEl.hidden = !onLast;
      if (onLast) bpStatusEl.textContent = `BP ${current}/${total}`;
    }

    if (btnBpPrev) {
      const enabled = onLast && activeBreakpointIdx > 0;
      btnBpPrev.disabled = !enabled;
      btnBpPrev.classList.toggle("is-disabled-muted", !enabled);
    }

    if (btnBpNext) {
      const enabled = onLast && total > 0 && activeBreakpointIdx < total - 1;
      btnBpNext.disabled = !enabled;
      btnBpNext.classList.toggle("is-disabled-muted", !enabled);
    }

    syncConsoleBreakpointHighlight();
    updateLineNumbers();
  }

  function refreshBreakpoints({ resetPosition = true } = {}) {
    if (!isLastStepActive()) {
      breakpointsList = [];
      activeBreakpointIdx = -1;
      updateBreakpointUi();
      return;
    }
    breakpointsList = buildCodeBreakpoints();
    if (resetPosition) activeBreakpointIdx = -1;
    else if (activeBreakpointIdx >= breakpointsList.length) activeBreakpointIdx = breakpointsList.length - 1;
    updateBreakpointUi();
  }

  function stepBreakpointColorOnly(targetIdx) {
    if (!isLastStepActive() || !breakpointsList.length) return;
    activeBreakpointIdx = Math.max(0, Math.min(targetIdx, breakpointsList.length - 1));
    updateBreakpointUi();
  }

  // ==================== Editor, linhas e abas ====================
  // Elemento oculto usado para medir a altura real de linhas com quebra (wrap).
  function ensureLineMeasureElement() {
    if (!editorTextarea || !editorWrapperEl) return null;
    if (!lineMeasureEl) {
      lineMeasureEl = document.createElement("div");
      lineMeasureEl.setAttribute("aria-hidden", "true");
      Object.assign(lineMeasureEl.style, {
        position: "absolute",
        visibility: "hidden",
        pointerEvents: "none",
        zIndex: "-1",
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        wordBreak: "break-word",
        boxSizing: "border-box"
      });
      editorWrapperEl.appendChild(lineMeasureEl);
    }
    const cs = getComputedStyle(editorTextarea);
    const innerWidth = Math.max(40, editorTextarea.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
    Object.assign(lineMeasureEl.style, {
      width: `${innerWidth}px`,
      fontFamily: cs.fontFamily,
      fontSize: cs.fontSize,
      lineHeight: cs.lineHeight,
      tabSize: cs.tabSize
    });
    return lineMeasureEl;
  }

  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;
    const measureEl = ensureLineMeasureElement();
    const cs = getComputedStyle(editorTextarea);
    const fallbackLineHeight = parseFloat(cs.lineHeight) || 19.68;
    const lines = editorTextarea.value.split("\n");

    const showBpColors = isLastStepActive();
    const activeBp = getActiveBreakpoint();
    const reachedMaxLine = activeBp ? activeBp.line : -1;
    const bpLines = new Set(showBpColors ? breakpointsList.map((bp) => bp.line) : []);

    lineNumbersEl.style.paddingTop = cs.paddingTop;
    lineNumbersEl.style.paddingBottom = cs.paddingBottom;

    const fragment = document.createDocumentFragment();
    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      let rowHeight = fallbackLineHeight;
      if (measureEl) {
        measureEl.textContent = lineText.length ? lineText : " ";
        const measured = measureEl.getBoundingClientRect().height;
        if (measured > 0) rowHeight = measured;
      }
      const row = document.createElement("div");
      row.className = "line-number-row";
      if (bpLines.has(lineNum)) row.classList.add("is-breakpoint");
      if (reachedMaxLine > 0 && lineNum <= reachedMaxLine && bpLines.has(lineNum)) {
        row.classList.add("is-bp-reached");
      }
      row.style.height = `${rowHeight}px`;
      row.style.lineHeight = cs.lineHeight;
      row.textContent = String(lineNum);
      fragment.appendChild(row);
    });

    lineNumbersEl.replaceChildren(fragment);
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  }

  function applySaveBarEditableState(editable) {
    const canSave = Boolean(editable);
    if (stepSaveBarEl) stepSaveBarEl.hidden = !canSave;
    if (btnSaveSolution) btnSaveSolution.disabled = !canSave;
    if (!canSave) setSaveStatus("");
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
    refreshBreakpoints({ resetPosition: true });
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

  function configureTabsForStep(stepData) {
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
    }

    const outputMap = { preview: Boolean(outputsCfg.Preview), console: Boolean(outputsCfg.Console) };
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
  }

  // Navega para um step, reconstruindo o codigo/consola acumulado; BP so ativa no ultimo step.
  async function goToStep(index) {
    const steps = getChallengeSteps();
    if (!steps.length) return;

    activeStepIndex = Math.max(0, Math.min(index, steps.length - 1));
    const stepData = getChallengeStepByIndex(activeStepIndex);
    const onLast = isLastStepActive();

    Object.assign(codeState, buildCodeStateUpToStep(activeStepIndex));
    activeBreakpointIdx = -1;

    renderStepPicker();
    renderCurrentChallengeStep(stepData, activeStepIndex);
    applyEditorEditableState(isStepEditable(stepData));
    applyConsoleInputState(isConsoleInputEnabled(stepData));
    setSaveStatus("");
    configureTabsForStep(stepData);

    if (onLast) {
      refreshBreakpoints({ resetPosition: true });
    } else {
      breakpointsList = [];
      updateBreakpointUi();
    }

    await executeRunCode();
    updateBreakpointUi();
  }

  // ==================== Eventos e execucao ====================
  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });
    editorTextarea.addEventListener("input", () => {
      if (!activeStepEditable) return;
      syncCodeStateFromEditor();
      refreshBreakpoints({ resetPosition: true });
    });
    editorTextarea.addEventListener("keydown", (event) => {
      if (!activeStepEditable || event.key !== "Tab") return;
      event.preventDefault();
      const start = editorTextarea.selectionStart;
      const end = editorTextarea.selectionEnd;
      editorTextarea.value = editorTextarea.value.slice(0, start) + "  " + editorTextarea.value.slice(end);
      editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
      syncCodeStateFromEditor();
      refreshBreakpoints({ resetPosition: true });
    });
    if (typeof ResizeObserver === "function") {
      const editorRo = new ResizeObserver(() => updateLineNumbers());
      editorRo.observe(editorTextarea);
    }
  }

  btnBpPrev?.addEventListener("click", () => {
    if (!btnBpPrev.disabled) stepBreakpointColorOnly(activeBreakpointIdx - 1);
  });
  btnBpNext?.addEventListener("click", () => {
    if (!btnBpNext.disabled) stepBreakpointColorOnly(activeBreakpointIdx < 0 ? 0 : activeBreakpointIdx + 1);
  });

  editorTabs.forEach((btn) => btn.addEventListener("click", () => {
    if (!btn.hidden && !btn.disabled) switchEditorTab(btn.dataset.editorTab);
  }));
  outputTabs.forEach((btn) => btn.addEventListener("click", () => {
    if (!btn.hidden && !btn.disabled) switchOutputTab(btn.dataset.outputTab);
  }));

  function syncConsoleBreakpointHighlight() {
    const bpApi = window.ChallengeBP;
    if (bpApi && typeof bpApi.syncConsoleHighlight === "function") {
      bpApi.syncConsoleHighlight(consoleLogsEl, getActiveBreakpoint(), isLastStepActive());
    }
  }

  function appendLog(type, text) {
    if (!consoleLogsEl || !consoleView) return;
    const bpApi = window.ChallengeBP;
    const isConsoleBpType = type === "info" || type === "warn" || type === "error";
    const entry =
      bpApi && typeof bpApi.createLogEntry === "function"
        ? bpApi.createLogEntry(type, text, {
            logCounter: bpLogState.logCounter,
            activeBp: getActiveBreakpoint(),
            isLastStep: isLastStepActive()
          })
        : (() => {
            const el = document.createElement("div");
            el.className = `log-entry ${type}`;
            el.textContent = text;
            return el;
          })();

    if (isConsoleBpType) {
      bpLogState.logCounter += 1;
    }

    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  function clearConsole() {
    bpLogState.logCounter = 0;
    if (consoleLogsEl) consoleLogsEl.replaceChildren();
  }

  // Recebe logs e comandos avaliados enviados pelo iframe isolado.
  window.addEventListener("message", (event) => {
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    const data = event.data;
    if (!data || data.source !== "playground-iframe") return;
    if (Number(data.runId) !== Number(previewFrame.dataset.runId || 0)) return;
    appendLog(data.type, data.message);
    if (data.type === "error") {
      if (isOutputTabAvailable("console")) switchOutputTab("console");
      focusOutputPane();
    }
  });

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

  function writeIframeSrcdoc(runId) {
    if (!previewFrame) return;
    clearConsole();

    const currentTab = activeEditorTab || "js";
    const effectiveJs = String(codeState.js || "");

    if (currentTab === "jsx" || currentTab === "py") {
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    if (currentTab === "js" && !validateActiveCode(currentTab, effectiveJs).ok) {
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const bridgeScript = `
      (function () {
        const RUN_ID = ${Number(runId)};
        function formatArg(arg) {
          if (typeof arg === "object" && arg !== null) {
            try { return JSON.stringify(arg, null, 2); } catch { return String(arg); }
          }
          return String(arg);
        }
        function send(type, args) {
          parent.postMessage({ source: "playground-iframe", runId: RUN_ID, type, message: Array.from(args).map(formatArg).join(" ") }, "*");
        }
        const origLog = console.log, origWarn = console.warn, origError = console.error;
        console.log = (...a) => { send("info", a); origLog.apply(console, a); };
        console.warn = (...a) => { send("warn", a); origWarn.apply(console, a); };
        console.error = (...a) => { send("error", a); origError.apply(console, a); };
        window.addEventListener("error", (e) => send("error", [e.message || "Erro de execucao"]));
        window.addEventListener("message", (event) => {
          if (event.source !== window.parent || !event.data || event.data.target !== "playground-eval") return;
          try {
            const result = new Function(event.data.code)();
            if (result !== undefined) send("result", ["<- " + formatArg(result)]);
          } catch (err) {
            send("error", [String(err)]);
          }
        });
      })();
    `;

    const safeCss = (codeState.css || "").replace(/<\/style>/gi, "<\\/style>");
    const safeHtml = codeState.html || "";
    const safeJs = effectiveJs.replace(/<\/script>/gi, "<\\/script>");
    const styleBlock = safeCss ? `<style>${safeCss}</style>` : "";
    const userScriptBlock = safeJs ? `<script>try { ${safeJs} } catch (err) { console.error(String(err)); }<\/script>` : "";

    previewFrame.srcdoc = [
      `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" />${styleBlock}</head><body>`,
      safeHtml,
      `<script>${bridgeScript}<\/script>`,
      userScriptBlock,
      `</body></html>`
    ].join("");
  }

  function executeRunCode() {
    const runId = ++currentRunId;
    runQueue = runQueue.then(
      () =>
        new Promise((resolve) => {
          if (runId !== currentRunId || !previewFrame) return resolve();
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            previewFrame.removeEventListener("load", onLoad);
            clearTimeout(timer);
            resolve();
          };
          const onLoad = () => {
            if (runId !== currentRunId) return finish();
            updateBreakpointUi();
            finish();
          };
          const timer = setTimeout(finish, 1500);
          previewFrame.addEventListener("load", onLoad, { once: true });
          previewFrame.dataset.runId = String(runId);
          writeIframeSrcdoc(runId);
        })
    );
    return runQueue;
  }

  btnClear?.addEventListener("click", () => {
    clearConsole();
    updateBreakpointUi();
  });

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

  // ==================== Inicializacao ====================
  async function initEditor() {
    setupCustomStepScrollbar();
    await loadProjectAssets();

    updateHeaderContext();
    updateChallengeTitle();
    renderProjectBadges();
    setupProjectNavigation();

    const steps = getChallengeSteps();
    if (!steps.length) {
      renderCurrentChallengeStep({ Step: "1", Description: "Nao foi possivel carregar o `project-data.js`." }, 0);
      applyEditorEditableState(false);
      applyConsoleInputState(false);
      updateBreakpointUi();
      return;
    }

    // Abre sempre no ultimo step para apresentar o estado acumulado e os BPs ativos.
    const lastIdx = getLastStepIndex();
    await goToStep(lastIdx);
  }

  void initEditor();
});