// Ficheiro: Painel/Solucoes/solucoes.js
// Finalidade: Acumulacao de codigo por step, calculo de delta e gravacao de solucoes.

(() => {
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

  function buildCodeStateUpToStep(targetIndex, steps) {
    const list = Array.isArray(steps) ? steps : [];
    const keys = ["HTML", "CSS", "JS", "JSX", "PY"];
    const lineBuffers = { html: [], css: [], js: [], jsx: [], py: [] };
    const limit = Math.min(targetIndex, list.length - 1);

    for (let i = 0; i <= limit; i += 1) {
      const editorsSol = extractEditorsSolutions(list[i]);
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

  function computeStepDeltaEntries(stepIndex, editorKey, currentCode, steps) {
    const lower = String(editorKey || "js").toLowerCase();
    const prevState =
      stepIndex > 0
        ? buildCodeStateUpToStep(stepIndex - 1, steps)
        : { html: "", css: "", js: "", jsx: "", py: "" };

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

  function setSaveStatus(statusEl, message, kind = "") {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("is-ok", "is-error");
    if (kind) statusEl.classList.add(kind);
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
    const safeEntries = Array.isArray(entries) && entries.length ? entries : [{ line: "1", value: "" }];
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

  async function saveCurrentStepSolution(ctx) {
    const {
      activeStepEditable,
      syncCodeStateFromEditor,
      getChallengeStepByIndex,
      activeStepIndex,
      getChallengeSteps,
      activeEditorTab,
      codeState,
      getCurrentProjectRelPath,
      statusEl,
      getFileHandle,
      setFileHandle,
      rawSource
    } = ctx;

    if (!activeStepEditable) return;
    syncCodeStateFromEditor();

    const stepData = getChallengeStepByIndex(activeStepIndex);
    if (!stepData) {
      setSaveStatus(statusEl, "Sem dados de desafio carregados.", "is-error");
      return;
    }

    const stepLabel = String(stepData.Step ?? activeStepIndex + 1);
    const tabKey = (activeEditorTab || "js").toUpperCase();
    const currentCode = codeState[activeEditorTab || "js"] ?? "";
    const entries = computeStepDeltaEntries(activeStepIndex, tabKey, currentCode, getChallengeSteps());
    const projectRel = getCurrentProjectRelPath();

    stepData.Solutions = stepData.Solutions || {};
    stepData.Solutions.Editors = stepData.Solutions.Editors || {};
    stepData.Solutions.Editors[tabKey] = entries.length === 1 ? entries[0] : entries;

    const lineSummary =
      entries.length === 1
        ? `linha ${entries[0].line}`
        : `linhas ${entries[0].line}-${entries[entries.length - 1].line}`;
    setSaveStatus(statusEl, `A guardar Step ${stepLabel} (${tabKey}, ${lineSummary})...`);

    try {
      const res = await fetch("/api/save-challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: projectRel, step: stepLabel, editor: tabKey, entries })
      });
      if (res.ok) {
        setSaveStatus(statusEl, `Guardado no servidor (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
        return;
      }
    } catch {
      // Sem servidor local.
    }

    if ("showOpenFilePicker" in window) {
      try {
        let handle = getFileHandle?.();
        if (!handle) {
          const [picked] = await window.showOpenFilePicker({
            types: [{ description: "JavaScript", accept: { "text/javascript": [".js"] } }]
          });
          handle = picked;
          setFileHandle?.(handle);
        }
        const file = await handle.getFile();
        const updatedText = updateChallengeSourceForStep(await file.text(), stepLabel, tabKey, entries);
        const writable = await handle.createWritable();
        await writable.write(updatedText);
        await writable.close();
        setSaveStatus(statusEl, `Guardado em ${handle.name} (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
        return;
      } catch (err) {
        if (err.name === "AbortError") {
          setSaveStatus(statusEl, "Selecao de ficheiro cancelada.");
          return;
        }
        setSaveStatus(statusEl, `Erro ao gravar: ${err.message}`, "is-error");
        return;
      }
    }

    if (rawSource) {
      triggerDownload(
        "project-data.js",
        updateChallengeSourceForStep(String(rawSource), stepLabel, tabKey, entries)
      );
      setSaveStatus(statusEl, `Transferido project-data.js (Step ${stepLabel}, ${lineSummary}).`, "is-ok");
      return;
    }

    setSaveStatus(statusEl, "Browser sem escrita direta; use Chrome/Edge ou servidor local.", "is-error");
  }

  window.PainelSolucoes = {
    extractEditorsSolutions,
    applyEditorSolutionEntry,
    buildCodeStateUpToStep,
    computeStepDeltaEntries,
    setSaveStatus,
    escapeJsString,
    formatEditorSolutionLiteral,
    updateChallengeSourceForStep,
    triggerDownload,
    saveCurrentStepSolution
  };
})();