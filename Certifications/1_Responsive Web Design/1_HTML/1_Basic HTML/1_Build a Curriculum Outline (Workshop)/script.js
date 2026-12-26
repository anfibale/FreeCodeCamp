// script.js
// Executavel: nao (script de cliente executado pelo navegador via index.html)
// Motor do editor: validacao por linha/loop, reset deterministico (Step 2+), pop-up no editor,
// pulso de falha (max 10s), pressao longa (3s) em Executar e redirecionamento no ultimo step
document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNANCIA DE TEMA (Global_theme.css) ----------------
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

  // ---------------- REFERENCIAS DO DOM ----------------
  const challengeSection = document.getElementById("challenge-test");
  const testConsoleSection = document.getElementById("test-console");
  const stepListEl = challengeSection?.querySelector(".step-list");
  const stepFeedbackEl = document.getElementById("step-feedback");
  const btnRunTest = document.getElementById("btn-run-test");
  const backLinkEl = document.querySelector(".header-actions a.theme-btn[href]");

  const challengeTitleEl = document.querySelector("#test-console .tc-title");
  const badgesContainerEl = document.querySelector("#test-console .project-header-badges");

  const editorTextarea = document.getElementById("code-editor");
  const lineNumbersEl = document.getElementById("line-numbers");
  const editorErrorPopupEl = document.getElementById("editor-error-popup");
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
  const btnResetStep = document.getElementById("btn-reset-step");
  const resetStepLabelEl = document.getElementById("reset-step-label");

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

  const EDITOR_KEYS = ["HTML", "CSS", "JS", "JSX", "PY"];
  const FAIL_PULSE_DURATION_MS = 10000;
  const ERROR_POPUP_DURATION_MS = 4500;
  const RUN_LONG_PRESS_MS = 3000;
  const FINISH_REDIRECT_DELAY_MS = 900;

  // Estado por step: { passed, submitted, snapshot }
  const stepVerificationState = Object.create(null);

  let activeStepNumber = "1";
  let activeEditorTab = null;
  let focusTimeoutId = null;
  let failPulseTimeoutId = null;
  let errorPopupTimeoutId = null;
  let finishRedirectTimeoutId = null;
  let hasInteractedInCurrentStep = false;

  // Controlo de pressao longa (3s) no botao Executar
  let runLongPressTimerId = null;
  let runCountdownIntervalId = null;
  let runLongPressTriggered = false;
  let runPointerActive = false;

  // ---------------- REDIRECIONAMENTO DO BOTAO VOLTAR ----------------
  function getBackUrl() {
    const rawHref = backLinkEl?.getAttribute("href")?.trim();
    if (!rawHref) return "../../../index.html";
    try {
      return new URL(rawHref, window.location.href).href;
    } catch {
      return rawHref;
    }
  }

  function redirectAfterWorkshopCompletion() {
    clearTimeout(finishRedirectTimeoutId);
    const targetUrl = getBackUrl();
    finishRedirectTimeoutId = setTimeout(() => {
      window.location.assign(targetUrl);
    }, FINISH_REDIRECT_DELAY_MS);
  }

  // ---------------- BOTAO RESET STEP (APENAS STEP 2+ APOS INTERACAO) ----------------
  function canResetCurrentStep() {
    const steps = getChallengeSteps();
    const currentStep = String(
      getChallengeStep(activeStepNumber)?.Step ?? activeStepNumber ?? "1"
    );
    const idx = steps.findIndex((item) => String(item.Step) === currentStep);
    return idx > 0 && currentStep !== "1";
  }

  function setResetButtonVisibility(visible) {
    const shouldShow = Boolean(visible) && canResetCurrentStep();
    if (btnResetStep) btnResetStep.hidden = !shouldShow;
    if (resetStepLabelEl) resetStepLabelEl.hidden = !shouldShow;
  }

  function markEditorInteraction() {
    if (!activeEditorTab) return;
    hasInteractedInCurrentStep = true;
    setResetButtonVisibility(true);
  }

  // ---------------- POP-UP SEMITRANSPARENTE NO FUNDO DO EDITOR ----------------
  function hideEditorErrorPopup() {
    clearTimeout(errorPopupTimeoutId);
    errorPopupTimeoutId = null;
    if (!editorErrorPopupEl) return;
    editorErrorPopupEl.classList.remove("is-open", "is-error", "is-warning", "is-info");
    editorErrorPopupEl.hidden = true;
    editorErrorPopupEl.textContent = "";
  }

  function showEditorErrorPopup(
    message,
    variant = "is-info",
    durationMs = ERROR_POPUP_DURATION_MS
  ) {
    if (!editorErrorPopupEl || !message) return;
    clearTimeout(errorPopupTimeoutId);

    editorErrorPopupEl.classList.remove("is-error", "is-warning", "is-info");
    if (variant) editorErrorPopupEl.classList.add(variant);

    editorErrorPopupEl.textContent = message;
    editorErrorPopupEl.hidden = false;
    void editorErrorPopupEl.offsetWidth;
    editorErrorPopupEl.classList.add("is-open");

    if (durationMs > 0) {
      errorPopupTimeoutId = setTimeout(() => {
        hideEditorErrorPopup();
      }, durationMs);
    }
  }

  // ---------------- PULSO DE CONTORNO EM CASO DE FALHA (MAX 10S) ----------------
  function stopFailPulse() {
    clearTimeout(failPulseTimeoutId);
    failPulseTimeoutId = null;
    challengeSection?.classList.remove("is-fail-pulse");
    testConsoleSection?.classList.remove("is-fail-pulse");
  }

  function startFailPulse() {
    stopFailPulse();
    void challengeSection?.offsetWidth;
    void testConsoleSection?.offsetWidth;
    challengeSection?.classList.add("is-fail-pulse");
    testConsoleSection?.classList.add("is-fail-pulse");

    failPulseTimeoutId = setTimeout(() => {
      stopFailPulse();
    }, FAIL_PULSE_DURATION_MS);
  }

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

  function normalizeLineEntries(solutionEntry) {
    if (!solutionEntry) return [];
    const list = Array.isArray(solutionEntry) ? solutionEntry : [solutionEntry];
    return list
      .filter((item) => item && typeof item === "object" && typeof item.value === "string")
      .map((item) => ({
        line: Math.max(1, Number.parseInt(item.line, 10) || 1),
        value: item.value.replace(/\r\n/g, "\n")
      }));
  }

  function applyLineEntriesToCode(currentCode, entries) {
    const lines = String(currentCode ?? "")
      .replace(/\r\n/g, "\n")
      .split("\n");

    entries.forEach(({ line, value }) => {
      const idx = line - 1;
      while (lines.length <= idx) {
        lines.push("");
      }
      lines[idx] = value;
    });

    return lines.join("\n");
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

  function renderCurrentChallengeStep(stepNumber) {
    if (!stepListEl) return;
    const stepData = getChallengeStep(stepNumber);
    if (!stepData) return;

    const currentStep = String(stepData.Step ?? stepNumber ?? "1");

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

  // ---------------- FEEDBACK ACIMA DE SUBMETER (APENAS "Passed" / "try again") ----------------
  function renderStepFeedback(status) {
    if (!stepFeedbackEl) return;

    if (status !== "passed" && status !== "retry") {
      stepFeedbackEl.hidden = true;
      stepFeedbackEl.dataset.status = "";
      stepFeedbackEl.textContent = "";
      return;
    }

    stepFeedbackEl.hidden = false;
    stepFeedbackEl.dataset.status = status;
    stepFeedbackEl.textContent = status === "passed" ? "Passed" : "try again";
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

  function transportValidatedCode(stepData) {
    syncCodeStateFromEditor();
    const enabled = stepData?.Editors || {};

    EDITOR_KEYS.forEach((key) => {
      if (enabled[key] === true) {
        const lowerKey = key.toLowerCase();
        codeState[lowerKey] = String(codeState[lowerKey] ?? "").replace(/\r\n/g, "\n");
      }
    });
  }

  // ---------------- RECONSTRUCAO POR LOOP (STEP 1..TARGET-1) ----------------
  function buildCodeFromSolutionsUpTo(targetStepNumber) {
    const steps = getChallengeSteps();
    const targetIdx = steps.findIndex((item) => String(item.Step) === String(targetStepNumber));
    const nextCode = {
      html: "",
      css: "",
      js: "",
      jsx: "",
      py: ""
    };

    if (targetIdx <= 0) {
      return nextCode;
    }

    for (let i = 0; i < targetIdx; i += 1) {
      const solutions = steps[i]?.Solutions?.Editors || {};
      EDITOR_KEYS.forEach((key) => {
        const lowerKey = key.toLowerCase();
        const raw = solutions[key];
        const entries = normalizeLineEntries(raw);

        if (entries.length) {
          nextCode[lowerKey] = applyLineEntriesToCode(nextCode[lowerKey], entries);
        } else if (typeof raw === "string" && raw.trim().length > 0) {
          nextCode[lowerKey] = raw.replace(/\r\n/g, "\n");
        }
      });
    }

    return nextCode;
  }

  function resetCurrentStepFromLoop() {
    if (!canResetCurrentStep()) return;

    const stepData = getChallengeStep(activeStepNumber);
    const stepNumber = String(stepData?.Step ?? activeStepNumber ?? "1");
    const reconstructed = buildCodeFromSolutionsUpTo(stepNumber);

    Object.assign(codeState, reconstructed);

    if (editorTextarea && activeEditorTab) {
      editorTextarea.value = codeState[activeEditorTab] ?? "";
      editorTextarea.scrollTop = 0;
    }

    const ver = getStepVerState(stepNumber);
    ver.passed = false;
    ver.snapshot = null;

    hasInteractedInCurrentStep = false;
    setResetButtonVisibility(false);

    stopFailPulse();
    renderStepFeedback("");
    syncTestButtonUI();
    updateLineNumbers();
    setEditorStatus("");
    showEditorErrorPopup(
      `Step ${stepNumber} reposto a partir das solucoes anteriores`,
      "is-info"
    );
    runCode({ shouldFocusOutput: false });
  }

  // ---------------- VALIDACAO EM MASSA DE TODOS OS STEPS (3S HOLD) ----------------
  function validateAllStepsFromLoop() {
    const steps = getChallengeSteps();
    if (!steps.length) return;

    const reconstructed = {
      html: "",
      css: "",
      js: "",
      jsx: "",
      py: ""
    };

    for (let i = 0; i < steps.length; i += 1) {
      const stepItem = steps[i];
      const stepNumber = String(stepItem.Step ?? i + 1);
      const solutions = stepItem?.Solutions?.Editors || {};

      EDITOR_KEYS.forEach((key) => {
        const lowerKey = key.toLowerCase();
        const raw = solutions[key];
        const entries = normalizeLineEntries(raw);

        if (entries.length) {
          reconstructed[lowerKey] = applyLineEntriesToCode(reconstructed[lowerKey], entries);
        } else if (typeof raw === "string" && raw.trim().length > 0) {
          reconstructed[lowerKey] = raw.replace(/\r\n/g, "\n");
        }
      });

      stepItem.Status = true;
      const ver = getStepVerState(stepNumber);
      ver.passed = true;
      ver.submitted = true;
      ver.snapshot = null;
    }

    Object.assign(codeState, reconstructed);

    const lastStepNumber = String(steps[steps.length - 1].Step ?? steps.length);
    applyStepConfig(lastStepNumber);

    steps.forEach((stepItem) => {
      const stepNumber = String(stepItem.Step);
      const ver = getStepVerState(stepNumber);
      ver.passed = true;
      ver.submitted = true;
      ver.snapshot = getEditorsSnapshot(stepItem);
    });

    if (editorTextarea && activeEditorTab) {
      editorTextarea.value = codeState[activeEditorTab] ?? "";
      editorTextarea.scrollTop = 0;
    }

    updateLineNumbers();
    renderStepFeedback("passed");
    syncTestButtonUI();
    runCode({ shouldFocusOutput: false });
    setEditorStatus("");
    showEditorErrorPopup(
      `Todos os ${steps.length} steps validados por loop`,
      "is-info"
    );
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
    const snapshotObj = {};

    EDITOR_KEYS.forEach((key) => {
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
    stopFailPulse();
    hideEditorErrorPopup();

    const stepData = getChallengeStep(activeStepNumber);
    const stepNumber = String(stepData?.Step ?? activeStepNumber ?? "1");
    const ver = getStepVerState(stepNumber);

    if (ver.passed && getEditorsSnapshot(stepData) !== ver.snapshot) {
      ver.passed = false;
      ver.snapshot = null;
      renderStepFeedback("");
      setEditorStatus("");
      showEditorErrorPopup("codigo alterado - volta a clicar em Verificar", "is-warning");
      syncTestButtonUI();
    }
  }

  function evaluateStepTest(stepData) {
    if (!stepData) return false;
    syncCodeStateFromEditor();

    const expectedEditors = stepData.Solutions?.Editors || {};
    const enabledEditors = stepData.Editors || {};
    const activeKeys = EDITOR_KEYS.filter((key) => enabledEditors[key] === true);

    const hasAnySolution = activeKeys.some((key) => {
      const raw = expectedEditors[key];
      return normalizeLineEntries(raw).length > 0 || normalizeCode(raw || "").length > 0;
    });

    if (!hasAnySolution) {
      return activeKeys.some(
        (key) => normalizeCode(codeState[key.toLowerCase()] || "").length > 0
      );
    }

    return activeKeys.every((key) => {
      const actualRaw = String(codeState[key.toLowerCase()] || "").replace(/\r\n/g, "\n");
      const rawSolution = expectedEditors[key];
      const entries = normalizeLineEntries(rawSolution);

      if (entries.length) {
        const lines = actualRaw.split("\n");
        return entries.every(({ line, value }) => {
          const actualLine = String(lines[line - 1] ?? "").trim();
          return actualLine === String(value).trim();
        });
      }

      const expected = normalizeCode(rawSolution || "");
      if (!expected) return true;
      return normalizeCode(actualRaw) === expected;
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
    stopFailPulse();
    hideEditorErrorPopup();
    hasInteractedInCurrentStep = false;
    setResetButtonVisibility(false);

    const stepData = getChallengeStep(stepNumber);
    activeStepNumber = String(stepData?.Step ?? stepNumber ?? "1");

    renderCurrentChallengeStep(activeStepNumber);
    renderStepFeedback("");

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
    applyStepConfig(stepNumber);
    runCode({ shouldFocusOutput: false });
  }

  // ---------------- EVENTOS DO EDITOR ----------------
  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    editorTextarea.addEventListener("input", () => {
      markEditorInteraction();
      syncCodeStateFromEditor();
      setEditorStatus("");
      updateLineNumbers();
      invalidateCurrentStepVerification();
    });

    editorTextarea.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") {
        markEditorInteraction();
        return;
      }
      event.preventDefault();
      markEditorInteraction();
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
      const msg = data.message || "erro de execucao";
      setEditorStatus("");
      showEditorErrorPopup(msg, "is-error");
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
    hideEditorErrorPopup();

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
        setEditorStatus("");
        showEditorErrorPopup("codigo nao valido", "is-warning");
        if (isOutputTabAvailable("console")) switchOutputTab("console");
        focusOutputPane();
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const validation = validateActiveCode(currentTab, currentCode);
    if (!validation.ok) {
      if (shouldFocusOutput) {
        setEditorStatus("");
        showEditorErrorPopup(validation.message, validation.variant || "is-warning");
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

  function clearRunLongPressTimers() {
    clearTimeout(runLongPressTimerId);
    clearInterval(runCountdownIntervalId);
    runLongPressTimerId = null;
    runCountdownIntervalId = null;
    runPointerActive = false;
  }

  if (btnRun) {
    btnRun.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      clearRunLongPressTimers();
      runPointerActive = true;
      runLongPressTriggered = false;

      const startedAt = Date.now();
      showEditorErrorPopup("Segura 3s para validar todos os steps...", "is-info", 0);

      runCountdownIntervalId = setInterval(() => {
        if (!runPointerActive) return;
        const remainingSec = Math.max(
          1,
          Math.ceil((RUN_LONG_PRESS_MS - (Date.now() - startedAt)) / 1000)
        );
        showEditorErrorPopup(
          `Segura ${remainingSec}s para validar todos os steps...`,
          "is-info",
          0
        );
      }, 250);

      runLongPressTimerId = setTimeout(() => {
        runLongPressTriggered = true;
        clearRunLongPressTimers();
        validateAllStepsFromLoop();
      }, RUN_LONG_PRESS_MS);
    });

    const cancelRunLongPress = () => {
      if (!runPointerActive) return;
      clearRunLongPressTimers();
      if (!runLongPressTriggered) {
        hideEditorErrorPopup();
      }
    };

    btnRun.addEventListener("pointerleave", cancelRunLongPress);
    btnRun.addEventListener("pointercancel", cancelRunLongPress);

    btnRun.addEventListener("pointerup", () => {
      const wasLongPress = runLongPressTriggered;
      clearRunLongPressTimers();
      if (wasLongPress) {
        runLongPressTriggered = false;
        return;
      }
      runCode({ shouldFocusOutput: true });
    });

    // Suporte de teclado: Enter/Space executa normalmente
    btnRun.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        runCode({ shouldFocusOutput: true });
      }
    });
  }

  btnClear?.addEventListener("click", clearConsole);
  btnResetStep?.addEventListener("click", resetCurrentStepFromLoop);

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
        stopFailPulse();
        hideEditorErrorPopup();
        ver.passed = true;
        ver.snapshot = currentSnapshot;
        renderStepFeedback("passed");
        setEditorStatus("");
        showEditorErrorPopup("teste ok - clica em submeter para avancar", "is-info");
      } else {
        ver.passed = false;
        ver.snapshot = null;
        renderStepFeedback("retry");
        setEditorStatus("");
        showEditorErrorPopup("teste falhou - tenta novamente", "is-warning");
        startFailPulse();
      }
      syncTestButtonUI();
      return;
    }

    // 2) Ja passou e codigo inalterado -> transporta codigo validado, submete e avanca
    stopFailPulse();
    hideEditorErrorPopup();
    transportValidatedCode(stepData);
    ver.submitted = true;
    if (stepData) stepData.Status = true;

    const steps = getChallengeSteps();
    const currentIdx = steps.findIndex((item) => String(item.Step) === stepNumber);
    const nextStep = currentIdx >= 0 ? steps[currentIdx + 1] : null;

    if (nextStep) {
      const nextStepNumber = String(nextStep.Step);
      const nextVer = getStepVerState(nextStepNumber);
      nextVer.passed = false;
      nextVer.snapshot = null;

      openStepByNumber(nextStepNumber);
      setEditorStatus("");
      showEditorErrorPopup(
        `Step ${stepNumber} submetido - codigo transportado para Step ${nextStepNumber}`,
        "is-info"
      );
    } else {
      syncTestButtonUI();
      setEditorStatus("");
      showEditorErrorPopup("Workshop concluido! A redirecionar...", "is-info", FINISH_REDIRECT_DELAY_MS + 400);
      redirectAfterWorkshopCompletion();
    }
  });

  // ---------------- INICIALIZACAO ----------------
  applyStepConfig(getChallengeSteps()[0]?.Step ?? "1");
  runCode({ shouldFocusOutput: false });
});