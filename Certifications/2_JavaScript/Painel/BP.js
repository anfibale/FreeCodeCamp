// Ficheiro: Certifications/2_JavaScript/Painel/BP.js
// Finalidade: Modulo auxiliar de breakpoints (apenas console.* e cor verde).

(() => {
  const CONSOLE_CALL_RX = /^\s*(?:[\w$.]+\s*=\s*)?console\.(?:log|warn|error)\s*\(/;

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

  function createLogEntry(type, text, state) {
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;

    if (type === "info" || type === "warn" || type === "error") {
      const bpIndex = state.logCounter++;
      entry.classList.add("is-bp-entry");
      entry.dataset.bpIndex = String(bpIndex);

      if (state.isLastStep && state.activeBp && state.activeBp.logIndex === bpIndex) {
        entry.classList.add("is-bp-match");
      }
    }

    return entry;
  }

  window.ChallengeBP = {
    buildCodeBreakpoints,
    syncConsoleHighlight,
    createLogEntry
  };
})();