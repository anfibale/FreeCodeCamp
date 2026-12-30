// Ficheiro: Painel/painel.js
// Finalidade: Orquestrador do painel em 2 colunas para a faixa 2_JavaScript.
// Delega:
//   - Solucoes/solucoes.js     -> window.PainelSolucoes
//   - Step/step.js             -> window.PainelSteps
//   - BreakPoint/BP.js         -> window.ChallengeBP
//   - Editores/Editores.js     -> window.PainelEditores
//   - Guardar/Guardar.js       -> window.PainelGuardar

document.addEventListener("DOMContentLoaded", () => {
  // ==================== Tema ====================
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Sincroniza o texto do botao de tema com o estado atual do <body>.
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

  // Controlos de autoria (visiveis apenas quando Editable === true).
  const authorEditorsTogglesEl = document.getElementById("author-editors-toggles");
  const authorOutputsTogglesEl = document.getElementById("author-outputs-toggles");
  const authorDescriptionInputEl = document.getElementById("author-description-input");
  const authorTotalStepsWrapEl = document.getElementById("author-total-steps-wrap");
  const authorTotalStepsInputEl = document.getElementById("author-total-steps-input");
  const authorGenerateStepsBtnEl = document.getElementById("author-generate-steps-btn");
  const authorUpdateStepsBtnEl = document.getElementById("author-update-steps-btn");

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
  const codeState = { html: "", css: "", js: "", jsx: "", py: "" };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  const FALLBACK_JS_FOLDERS = [
    "1_Variables and Strings/1_Build a Greeting Bot (Workshop)",
    "1_Variables and Strings/2_Build a JavaScript Trivia Bot (Lab)"
  ];

  let activeStepIndex = 0;
  let activeStepEditable = true;
  let activeConsoleInputEnabled = true;
  let challengeFileHandle = null;

  let currentRunId = 0;
  let runQueue = Promise.resolve();

  let isDraggingThumb = false;
  let dragStartY = 0;
  let dragStartScrollTop = 0;

  // ==================== Modulos ====================
  const solucoesApi = window.PainelSolucoes || {};
  const stepsApi = window.PainelSteps || {};
  const bpApi = window.ChallengeBP || {};
  const editoresApi = window.PainelEditores || {};
  const guardarApi = window.PainelGuardar || {};

  let editoresCtrl = null;
  let guardarCtrl = null;

  // Ponte de breakpoints ligada ao estado atual do painel.
  const bpBridge =
    typeof bpApi.createBridge === "function"
      ? bpApi.createBridge({
          getSteps: () => getChallengeSteps(),
          getActiveStepIndex: () => activeStepIndex,
          getActiveTab: () => editoresCtrl?.getActiveTab?.() || "js",
          getCode: (tab) => codeState[tab] ?? "",
          getStatusEl: () => bpStatusEl,
          getPrevBtn: () => btnBpPrev,
          getNextBtn: () => btnBpNext,
          getLogsEl: () => consoleLogsEl,
          onUpdateLineNumbers: () => editoresCtrl?.updateLineNumbers?.()
        })
      : null;

  // Helper de status de gravacao partilhado com controladores.
  function setSaveStatus(message, kind = "") {
    if (typeof solucoesApi.setSaveStatus === "function") {
      solucoesApi.setSaveStatus(saveSolutionStatusEl, message, kind);
    } else if (saveSolutionStatusEl) {
      saveSolutionStatusEl.textContent = message;
    }
  }

  // Controlador dos editores, abas e numeracao de linhas.
  editoresCtrl =
    typeof editoresApi.createController === "function"
      ? editoresApi.createController({
          editorWrapperEl,
          editorTextarea,
          lineNumbersEl,
          activeEditorLabel,
          activeOutputLabel,
          outputPaneEl,
          editorTabs,
          outputTabs,
          consoleView,
          previewView,
          userInputForm,
          editorLabels,
          codeState,
          stepSaveBarEl,
          btnSaveSolution,
          setSaveStatus,
          applyConsoleInputState,
          getActiveConsoleInputEnabled: () => activeConsoleInputEnabled,
          getActiveStepEditable: () => activeStepEditable,
          setActiveStepEditable: (val) => {
            activeStepEditable = Boolean(val);
          },
          getBpBridge: () => bpBridge
        })
      : null;

  // ==================== Scroll customizado ====================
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

  function getLastStepIndex() {
    if (bpBridge?.getLastStepIndex) return bpBridge.getLastStepIndex();
    const steps = getChallengeSteps();
    return steps.length > 0 ? steps.length - 1 : 0;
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

  // Aplica o estado ativo/inativo do input da consola e do botao Enviar.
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
      return decodeURIComponent(rawPath)
        .split(/[?#]/)[0]
        .replace(/\\/g, "/")
        .split("/")
        .filter(Boolean);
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
    return certLabel && areaLabel
      ? `${certLabel} · ${areaLabel}`
      : `${formatSegmentLabel(TRACK_NAME)} · ${areaLabel || certLabel}`;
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
    const kindRaw =
      matched?.kind || (/\(lab\)$/i.test(currentRel) ? "lab" : /\(workshop\)$/i.test(currentRel) ? "workshop" : "");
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
    window.location.href = `./painel.html?${params.toString()}`;
  }

  btnPrevProject?.addEventListener("click", () => {
    if (!btnPrevProject.disabled) navigateToProject(btnPrevProject.dataset.targetProject);
  });
  btnNextProject?.addEventListener("click", () => {
    if (!btnNextProject.disabled) navigateToProject(btnNextProject.dataset.targetProject);
  });

  // ==================== Steps e autoria ====================
  function renderStepPicker() {
    stepsApi.renderStepPicker?.({
      stepPickerEl,
      getChallengeSteps,
      activeStepIndex,
      onSelectStep: (idx) => void goToStep(idx)
    });
  }

  function renderCurrentChallengeStep(stepData, index) {
    if (typeof stepsApi.renderCurrentChallengeStep === "function") {
      stepsApi.renderCurrentChallengeStep(
        {
          stepListEl,
          stepScrollAreaEl,
          syncStepScrollIndicator
        },
        stepData,
        index
      );
      return;
    }
    if (!stepListEl || !stepData) return;
    stepListEl.replaceChildren();
    const heading = document.createElement("h2");
    heading.className = "step-heading";
    heading.textContent = `Step ${stepData.Step ?? index + 1}`;
    const p = document.createElement("p");
    p.textContent = stepData.Description || "";
    stepListEl.append(heading, p);
  }

  // Controlador de autoria e gravacao (delegado a Guardar/Guardar.js).
  guardarCtrl =
    typeof guardarApi.createController === "function"
      ? guardarApi.createController({
          editorsTogglesEl: authorEditorsTogglesEl,
          outputsTogglesEl: authorOutputsTogglesEl,
          descriptionInputEl: authorDescriptionInputEl,
          totalStepsWrapEl: authorTotalStepsWrapEl,
          totalStepsInputEl: authorTotalStepsInputEl,
          generateStepsBtnEl: authorGenerateStepsBtnEl,
          updateStepsBtnEl: authorUpdateStepsBtnEl,
          saveBarEl: stepSaveBarEl,
          saveBtnEl: btnSaveSolution,
          statusEl: saveSolutionStatusEl,
          applyConsoleInputState,
          getActiveStepIndex: () => activeStepIndex,
          getChallengeSteps,
          getChallengeStepByIndex,
          isStepEditable,
          getActiveTab: () => editoresCtrl?.getActiveTab?.() || "js",
          codeState,
          syncCodeStateFromEditor: () => editoresCtrl?.syncCodeStateFromEditor?.(),
          computeStepDeltaEntries: (idx, key, code, steps) =>
            solucoesApi.computeStepDeltaEntries?.(idx, key, code, steps),
          configureTabsForStep: (stepData) => editoresCtrl?.configureTabsForStep?.(stepData),
          renderCurrentStep: renderCurrentChallengeStep,
          goToStep,
          getCurrentProjectRelPath,
          getFileHandle: () => challengeFileHandle,
          setFileHandle: (handle) => {
            challengeFileHandle = handle;
          },
          getRawSource: () => window.CHALLENGE_RAW_SOURCE
        })
      : null;

  async function goToStep(index) {
    if (typeof stepsApi.goToStep === "function") {
      await stepsApi.goToStep(index, {
        getChallengeSteps,
        getChallengeStepByIndex,
        getLastStepIndex,
        setActiveStepIndex: (idx) => {
          activeStepIndex = idx;
        },
        codeState,
        buildCodeStateUpToStep: (idx, steps) => solucoesApi.buildCodeStateUpToStep?.(idx, steps) || codeState,
        resetActiveBreakpoint: () => bpBridge?.resetActiveBreakpoint?.(),
        renderPicker: renderStepPicker,
        renderStep: renderCurrentChallengeStep,
        applyEditorEditableState: (editable) => editoresCtrl?.applyEditorEditableState?.(editable),
        isStepEditable,
        applyConsoleInputState,
        isConsoleInputEnabled,
        setSaveStatus,
        configureTabsForStep: (stepData) => editoresCtrl?.configureTabsForStep?.(stepData),
        onEnterLastStep: () => bpBridge?.refreshBreakpoints?.({ resetPosition: true }),
        onLeaveLastStep: () => {
          bpBridge?.clearBreakpoints?.();
          bpBridge?.updateBreakpointUi?.();
        },
        executeRunCode,
        updateBreakpointUi: () => bpBridge?.updateBreakpointUi?.()
      });
    }

    // Sincroniza os controlos de autoria com o step ativo apos a navegacao.
    guardarCtrl?.sync?.(getChallengeStepByIndex(activeStepIndex));
  }

  // ==================== Eventos e execucao ====================
  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });
    editorTextarea.addEventListener("input", () => {
      if (!activeStepEditable) return;
      editoresCtrl?.syncCodeStateFromEditor?.();
      bpBridge?.refreshBreakpoints?.({ resetPosition: true });
    });
    editorTextarea.addEventListener("keydown", (event) => {
      if (!activeStepEditable || event.key !== "Tab") return;
      event.preventDefault();
      const start = editorTextarea.selectionStart;
      const end = editorTextarea.selectionEnd;
      editorTextarea.value = editorTextarea.value.slice(0, start) + "  " + editorTextarea.value.slice(end);
      editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
      editoresCtrl?.syncCodeStateFromEditor?.();
      bpBridge?.refreshBreakpoints?.({ resetPosition: true });
    });
    if (typeof ResizeObserver === "function") {
      const editorRo = new ResizeObserver(() => editoresCtrl?.updateLineNumbers?.());
      editorRo.observe(editorTextarea);
    }
  }

  btnBpPrev?.addEventListener("click", () => bpBridge?.stepPrev?.());
  btnBpNext?.addEventListener("click", () => bpBridge?.stepNext?.());

  editorTabs.forEach((btn) =>
    btn.addEventListener("click", () => {
      if (!btn.hidden && !btn.disabled) editoresCtrl?.switchEditorTab?.(btn.dataset.editorTab);
    })
  );
  outputTabs.forEach((btn) =>
    btn.addEventListener("click", () => {
      if (!btn.hidden && !btn.disabled) editoresCtrl?.switchOutputTab?.(btn.dataset.outputTab);
    })
  );

  function appendLog(type, text) {
    if (!consoleLogsEl || !consoleView) return;
    const entry = bpBridge?.createEntry
      ? bpBridge.createEntry(type, text)
      : (() => {
          const el = document.createElement("div");
          el.className = `log-entry ${type}`;
          el.textContent = text;
          return el;
        })();

    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  function clearConsole() {
    bpBridge?.resetLogCounter?.();
    if (consoleLogsEl) consoleLogsEl.replaceChildren();
  }

  window.addEventListener("message", (event) => {
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    const data = event.data;
    if (!data || data.source !== "playground-iframe") return;
    if (Number(data.runId) !== Number(previewFrame.dataset.runId || 0)) return;
    appendLog(data.type, data.message);
    if (data.type === "error") {
      if (editoresCtrl?.isOutputTabAvailable?.("console")) editoresCtrl.switchOutputTab("console");
      editoresCtrl?.focusOutputPane?.();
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

    const currentTab = editoresCtrl?.getActiveTab?.() || "js";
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
            bpBridge?.updateBreakpointUi?.();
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
    bpBridge?.updateBreakpointUi?.();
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
      renderCurrentChallengeStep(
        { Step: "1", Description: "Nao foi possivel carregar o `project-data.js`." },
        0
      );
      editoresCtrl?.applyEditorEditableState?.(false);
      applyConsoleInputState(false);
      guardarCtrl?.sync?.(null);
      bpBridge?.updateBreakpointUi?.();
      return;
    }

    await goToStep(getLastStepIndex());
  }

  void initEditor();
});