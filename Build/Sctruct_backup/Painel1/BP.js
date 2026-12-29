(() => {
  const CONSOLE_CALL_RX = /^\s*(?:[\w$.]+\s*=\s*)?console\.(?:log|warn|error)\s*\(/;

  function createController({ statusEl, prevBtn, nextBtn, logsEl, isLastStep, getCode, onRenderLines }) {
    const state = {
      list: [],
      activeIdx: -1,
      logCounter: 0
    };

    function getActive() {
      if (!isLastStep() || state.activeIdx < 0) return null;
      return state.list[state.activeIdx] || null;
    }

    function build(tab) {
      if ((tab || "js") !== "js") {
        state.list = [];
        state.activeIdx = -1;
        return;
      }
      const lines = String(getCode() || "").replace(/\r\n/g, "\n").split("\n");
      const list = [];
      let logIndex = 0;
      lines.forEach((line, idx) => {
        if (CONSOLE_CALL_RX.test(line)) {
          list.push({ type: "log", line: idx + 1, logIndex: logIndex++ });
        }
      });
      state.list = list;
      state.activeIdx = -1;
    }

    function syncConsole() {
      if (!logsEl) return;
      const target = getActive()?.logIndex ?? -1;
      logsEl.querySelectorAll(".log-entry.is-bp-entry").forEach((el) => {
        el.classList.toggle("is-bp-match", target >= 0 && Number(el.dataset.bpIndex) === target);
      });
    }

    function updateUi() {
      const onLast = isLastStep();
      const total = state.list.length;
      const current = onLast && state.activeIdx >= 0 ? state.activeIdx + 1 : 0;

      if (statusEl) {
        statusEl.hidden = !onLast;
        if (onLast) statusEl.textContent = `BP ${current}/${total}`;
      }
      if (prevBtn) {
        const ok = onLast && state.activeIdx > 0;
        prevBtn.disabled = !ok;
        prevBtn.classList.toggle("is-disabled-muted", !ok);
      }
      if (nextBtn) {
        const ok = onLast && total > 0 && state.activeIdx < total - 1;
        nextBtn.disabled = !ok;
        nextBtn.classList.toggle("is-disabled-muted", !ok);
      }

      syncConsole();
      onRenderLines?.();
    }

    function appendLog(type, text, containerEl) {
      const el = document.createElement("div");
      el.className = `log-entry ${type}`;
      el.textContent = text;

      if (type === "info" || type === "warn" || type === "error") {
        const bpIndex = state.logCounter++;
        el.classList.add("is-bp-entry");
        el.dataset.bpIndex = String(bpIndex);
        if (getActive()?.logIndex === bpIndex) el.classList.add("is-bp-match");
      }

      containerEl?.appendChild(el);
      return el;
    }

    prevBtn?.addEventListener("click", () => {
      if (!isLastStep() || state.activeIdx <= 0) return;
      state.activeIdx -= 1;
      updateUi();
    });

    nextBtn?.addEventListener("click", () => {
      if (!isLastStep() || !state.list.length || state.activeIdx >= state.list.length - 1) return;
      state.activeIdx += 1;
      updateUi();
    });

    return {
      resetConsole() {
        state.logCounter = 0;
      },
      onStepOrTabChange(tab) {
        if (!isLastStep()) {
          state.list = [];
          state.activeIdx = -1;
        } else {
          build(tab);
        }
        updateUi();
      },
      onCodeInput(tab) {
        if (!isLastStep()) return;
        build(tab);
        updateUi();
      },
      updateUi,
      appendLog,
      getLineMeta() {
        if (!isLastStep()) return { activeLine: -1, bpLines: new Set() };
        return {
          activeLine: getActive()?.line ?? -1,
          bpLines: new Set(state.list.map((bp) => bp.line))
        };
      }
    };
  }

  window.ChallengeBP = { createController };
})();