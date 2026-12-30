// Ficheiro: Painel/BP/bp.js
// Finalidade: Modulo de breakpoints (identificacao de console.*, estado de navegacao e destaque verde).

(() => {
  const CONSOLE_CALL_RX = /^\s*(?:[\w$.]+\s*=\s*)?console\.(?:log|warn|error)\s*\(/;

  // Extrai breakpoints de codigo (linhas com console.log/warn/error) para o editor ativo.
  function buildCodeBreakpoints(code, activeTab) {
    if ((activeTab || "js") !== "js") return [];
    const lines = String(code || "").replace(/\r\n/g, "\n").split("\n");
    const list = [];
    let logIndex = 0;

    lines.forEach((lineText, idx) => {
      if (CONSOLE_CALL_RX.test(lineText)) {
        list.push({
          type: "log",
          line: idx + 1,
          logIndex
        });
        logIndex += 1;
      }
    });

    return list;
  }

  // Sincroniza o destaque visual das entradas da consola com o breakpoint ativo.
  function syncConsoleHighlight(consoleLogsEl, activeBp, isLastStep) {
    if (!consoleLogsEl) return;
    const entries = Array.from(consoleLogsEl.querySelectorAll(".log-entry.is-bp-entry"));
    const targetLogIndex = isLastStep && activeBp ? activeBp.logIndex : -1;

    entries.forEach((entry) => {
      const idx = Number(entry.dataset.bpIndex);
      const matches = targetLogIndex >= 0 && idx === targetLogIndex;
      entry.classList.toggle("is-bp-match", matches);
    });
  }

  // Cria um elemento de log da consola e associa o indice de breakpoint quando aplicavel.
  function createLogEntry(type, text, state) {
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;

    if (type === "info" || type === "warn" || type === "error") {
      const currentCounter = Number.isFinite(state?.logCounter) ? state.logCounter : 0;
      const bpIndex = currentCounter;
      if (state && typeof state === "object") state.logCounter = currentCounter + 1;

      entry.classList.add("is-bp-entry");
      entry.dataset.bpIndex = String(bpIndex);

      if (state?.isLastStep && state?.activeBp && state.activeBp.logIndex === bpIndex) {
        entry.classList.add("is-bp-match");
      }
    }

    return entry;
  }

  // Cria a ponte de estado e controlos de breakpoints ligada ao painel.
  function createBridge(ctx) {
    const {
      getSteps,
      getActiveStepIndex,
      getActiveTab,
      getCode,
      getStatusEl,
      getPrevBtn,
      getNextBtn,
      getLogsEl,
      onUpdateLineNumbers
    } = ctx;

    let breakpointsList = [];
    let activeBreakpointIdx = -1;
    const logState = { logCounter: 0 };

    function getLastStepIndex() {
      const steps = getSteps?.() || [];
      return steps.length > 0 ? steps.length - 1 : 0;
    }

    function isLastStepActive() {
      return (getActiveStepIndex?.() ?? 0) === getLastStepIndex();
    }

    function getActiveBreakpoint() {
      if (!isLastStepActive() || activeBreakpointIdx < 0) return null;
      return breakpointsList[activeBreakpointIdx] || null;
    }

    // Repoe o indice para -1 (estado 0/N, sem breakpoint ativo).
    function resetActiveBreakpoint() {
      activeBreakpointIdx = -1;
    }

    function clearBreakpoints() {
      breakpointsList = [];
      activeBreakpointIdx = -1;
    }

    function getLineMeta() {
      if (!isLastStepActive()) {
        return {
          showBpColors: false,
          reachedMaxLine: -1,
          bpLines: new Set()
        };
      }
      const activeBp = getActiveBreakpoint();
      return {
        showBpColors: true,
        reachedMaxLine: activeBp ? activeBp.line : -1,
        bpLines: new Set(breakpointsList.map((bp) => bp.line))
      };
    }

    function syncConsoleBreakpointHighlight() {
      syncConsoleHighlight(getLogsEl?.(), getActiveBreakpoint(), isLastStepActive());
    }

    // Atualiza o contador BP x/y e o estado dos botoes Anterior/Proximo.
    function updateBreakpointUi() {
      const onLast = isLastStepActive();
      const total = breakpointsList.length;
      const current = onLast && activeBreakpointIdx >= 0 ? activeBreakpointIdx + 1 : 0;
      const statusEl = getStatusEl?.();
      const prevBtn = getPrevBtn?.();
      const nextBtn = getNextBtn?.();

      if (statusEl) {
        statusEl.hidden = !onLast;
        if (onLast) statusEl.textContent = `BP ${current}/${total}`;
      }

      if (prevBtn) {
        const enabled = onLast && total > 0 && activeBreakpointIdx >= 0;
        prevBtn.disabled = !enabled;
        prevBtn.classList.toggle("is-disabled-muted", !enabled);
      }

      if (nextBtn) {
        const enabled = onLast && total > 0 && activeBreakpointIdx < total - 1;
        nextBtn.disabled = !enabled;
        nextBtn.classList.toggle("is-disabled-muted", !enabled);
      }

      syncConsoleBreakpointHighlight();
      onUpdateLineNumbers?.();
    }

    // Recalcula a lista de breakpoints a partir do codigo atual.
    function refreshBreakpoints({ resetPosition = true } = {}) {
      if (!isLastStepActive()) {
        clearBreakpoints();
        updateBreakpointUi();
        return;
      }
      const tab = getActiveTab?.() || "js";
      const code = getCode?.(tab) ?? "";
      breakpointsList = buildCodeBreakpoints(code, tab);
      if (resetPosition) activeBreakpointIdx = -1;
      else if (activeBreakpointIdx >= breakpointsList.length) activeBreakpointIdx = breakpointsList.length - 1;
      updateBreakpointUi();
    }

    // Move o indice de breakpoint dentro de [-1, total - 1] para permitir voltar a 0/N.
    function stepBreakpointColorOnly(targetIdx) {
      if (!isLastStepActive() || !breakpointsList.length) return;
      activeBreakpointIdx = Math.max(-1, Math.min(targetIdx, breakpointsList.length - 1));
      updateBreakpointUi();
    }

    function stepPrev() {
      const prevBtn = getPrevBtn?.();
      if (prevBtn && !prevBtn.disabled) stepBreakpointColorOnly(activeBreakpointIdx - 1);
    }

    function stepNext() {
      const nextBtn = getNextBtn?.();
      if (nextBtn && !nextBtn.disabled) {
        stepBreakpointColorOnly(activeBreakpointIdx < 0 ? 0 : activeBreakpointIdx + 1);
      }
    }

    function resetLogCounter() {
      logState.logCounter = 0;
    }

    function createEntry(type, text) {
      const isConsoleBpType = type === "info" || type === "warn" || type === "error";
      const entry = createLogEntry(type, text, {
        logCounter: logState.logCounter,
        activeBp: getActiveBreakpoint(),
        isLastStep: isLastStepActive()
      });
      if (isConsoleBpType) logState.logCounter += 1;
      return entry;
    }

    return {
      getLastStepIndex,
      isLastStepActive,
      getActiveBreakpoint,
      resetActiveBreakpoint,
      clearBreakpoints,
      getLineMeta,
      syncConsoleBreakpointHighlight,
      updateBreakpointUi,
      refreshBreakpoints,
      stepBreakpointColorOnly,
      stepPrev,
      stepNext,
      resetLogCounter,
      createEntry
    };
  }

  window.ChallengeBP = {
    buildCodeBreakpoints,
    syncConsoleHighlight,
    createLogEntry,
    createBridge
  };
})();