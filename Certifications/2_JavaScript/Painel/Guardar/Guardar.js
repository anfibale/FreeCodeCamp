// Ficheiro: Painel/Guardar/Guardar.js
// Finalidade: Controlos de autoria, gravacao do step atual (Guardar Solucao),
// geracao de ficheiro base (Gerar) e redimensionamento preservando dados (Atualizar).

(() => {
  const EDITOR_KEYS = ["HTML", "CSS", "JS", "JSX", "PY"];
  const OUTPUT_KEYS = ["Preview", "Console"];

  // Atualiza mensagem e classe visual de estado no rodape.
  function setStatus(statusEl, message, kind = "") {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("is-ok", "is-error");
    if (kind) statusEl.classList.add(kind);
  }

  // Escapa caracteres especiais para literais JS validos.
  function escapeJsString(value) {
    return String(value ?? "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n");
  }

  // Escapa caracteres especiais para uso em Expressao Regular.
  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Formata `{ line: "n", value: "..." }` ou array de deltas.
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

  // Formata um mapa booleano como `{ HTML: false, CSS: false, ... }`.
  function formatBooleanMapLiteral(keys, mapObj) {
    const source = mapObj && typeof mapObj === "object" ? mapObj : {};
    return `{ ${keys.map((key) => `${key}: ${Boolean(source[key])}`).join(", ")} }`;
  }

  // Incrementa 10 a um numero de linha mantendo fallback seguro.
  function bumpLineByTen(rawLine, fallbackNum) {
    const parsed = parseInt(String(rawLine ?? ""), 10);
    const base = Number.isFinite(parsed) ? parsed : Number(fallbackNum) || 1;
    return String(base + 10);
  }

  // Cria um step vazio no formato base com ConsoleInput desligado por defeito.
  function createEmptyStep(stepNumber) {
    const n = String(stepNumber);
    return {
      Type: "",
      Step: n,
      Description: "",
      Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },
      Editable: true,
      Outputs: { Preview: false, Console: true },
      ConsoleInput: false,
      Status: false,
      Solutions: {
        Editors: {
          HTML: { line: n, value: "" },
          CSS: { line: n, value: "" },
          JS: { line: n, value: "" },
          JSX: { line: n, value: "" },
          PY: { line: n, value: "" }
        }
      }
    };
  }

  // Gera o bloco de um step vazio no formato base com ConsoleInput: false.
  function serializeTemplateStep(stepNumber) {
    const n = String(stepNumber);
    return [
      "  {",
      '    Type: "",',
      `    Step: "${n}",`,
      '    Description: "",',
      "    Editors: { HTML: false, CSS: false, JS: true, JSX: false, PY: false },",
      "    Editable: true,",
      "    Outputs: { Preview: false, Console: true },",
      "    ConsoleInput: false,",
      "    Status: false,",
      "    Solutions: {",
      "      Editors: {",
      `        HTML: { line: "${n}", value: "" },`,
      `        CSS: { line: "${n}", value: "" },`,
      `        JS: { line: "${n}", value: "" },`,
      `        JSX: { line: "${n}", value: "" },`,
      `        PY: { line: "${n}", value: "" }`,
      "      }",
      "    }",
      "  }"
    ].join("\n");
  }

  // Preserva `Solutions` no Atualizar e soma +10 na linha sempre que `value === ""`.
  function serializeExistingStep(stepData, stepNumber, bumpEmptyLine = false) {
    const n = String(stepNumber);
    const editors = stepData?.Editors || { HTML: false, CSS: false, JS: true, JSX: false, PY: false };
    const outputs = stepData?.Outputs || { Preview: false, Console: true };
    const consoleInput = typeof stepData?.ConsoleInput === "boolean" ? stepData.ConsoleInput : false;
    const editable = typeof stepData?.Editable === "boolean" ? stepData.Editable : true;
    const sol = stepData?.Solutions?.Editors || {};

    const resolveLine = (rawLine) => {
      const baseLine = String(rawLine ?? n);
      if (!bumpEmptyLine || stepData?._lineBumped10) return baseLine;
      return bumpLineByTen(baseLine, stepNumber);
    };

    const serializeLang = (langKey) => {
      const raw = sol[langKey];
      if (Array.isArray(raw)) {
        const items = raw.map((e) => {
          const val = String(e?.value ?? "");
          const line = val === "" ? resolveLine(e?.line) : String(e?.line ?? n);
          return `          { line: "${escapeJsString(line)}", value: "${escapeJsString(val)}" }`;
        });
        return `[\n${items.join(",\n")}\n        ]`;
      }
      if (raw && typeof raw === "object") {
        const val = String(raw.value ?? "");
        const line = val === "" ? resolveLine(raw.line) : String(raw.line ?? n);
        return `{ line: "${escapeJsString(line)}", value: "${escapeJsString(val)}" }`;
      }
      const val = String(raw ?? "");
      const line = val === "" ? resolveLine(n) : n;
      return `{ line: "${escapeJsString(line)}", value: "${escapeJsString(val)}" }`;
    };

    return [
      "  {",
      `    Type: "${escapeJsString(stepData?.Type ?? "")}",`,
      `    Step: "${n}",`,
      `    Description: "${escapeJsString(stepData?.Description ?? "")}",`,
      `    Editors: ${formatBooleanMapLiteral(EDITOR_KEYS, editors)},`,
      `    Editable: ${editable},`,
      `    Outputs: ${formatBooleanMapLiteral(OUTPUT_KEYS, outputs)},`,
      `    ConsoleInput: ${consoleInput},`,
      `    Status: ${Boolean(stepData?.Status)},`,
      "    Solutions: {",
      "      Editors: {",
      `        HTML: ${serializeLang("HTML")},`,
      `        CSS: ${serializeLang("CSS")},`,
      `        JS: ${serializeLang("JS")},`,
      `        JSX: ${serializeLang("JSX")},`,
      `        PY: ${serializeLang("PY")}`,
      "      }",
      "    }",
      "  }"
    ].join("\n");
  }

  // Gera o conteudo completo de um novo `challenge-data.js` com `totalSteps` steps vazios.
  function buildTemplateChallengeSource(totalSteps) {
    const count = Math.max(1, Number(totalSteps) || 1);
    const blocks = [];
    for (let i = 1; i <= count; i += 1) {
      blocks.push(serializeTemplateStep(i));
    }

    return [
      "// .js",
      "// Ficheiro: challenge-data.js",
      "// Finalidade: Define os passos do workshop/lab em window.CHALLENGE (Editors, Outputs, Editable e Solutions).",
      "",
      "window.CHALLENGE = [",
      "  ",
      blocks.join(",\n"),
      "];",
      ""
    ].join("\n");
  }

  // Gera o conteudo de `challenge-data.js` preservando os steps existentes ate `totalSteps`.
  function buildResizedChallengeSource(steps, totalSteps) {
    const count = Math.max(1, Number(totalSteps) || 1);
    const blocks = [];
    for (let i = 0; i < count; i += 1) {
      const stepNum = i + 1;
      const existing = steps[i];
      blocks.push(existing ? serializeExistingStep(existing, stepNum, true) : serializeTemplateStep(stepNum));
    }

    return [
      "// .js",
      "// Ficheiro: challenge-data.js",
      "// Finalidade: Define os passos do workshop/lab em window.CHALLENGE (Editors, Outputs, Editable e Solutions).",
      "",
      "window.CHALLENGE = [",
      "  ",
      blocks.join(",\n"),
      "];",
      ""
    ].join("\n");
  }

  // Localiza o intervalo `{ ... }` de um step no codigo fonte existente.
  function findStepBlockRange(source, stepLabel) {
    const stepRx = new RegExp(`Step:\\s*["']${escapeRegExp(stepLabel)}["']`);
    const stepMatch = stepRx.exec(source);
    if (!stepMatch) return null;

    const start = source.lastIndexOf("{", stepMatch.index);
    if (start === -1) return null;

    let depth = 0;
    let quote = null;
    let escaped = false;

    for (let i = start; i < source.length; i += 1) {
      const ch = source[i];
      if (quote) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        continue;
      }
      if (ch === "{") depth += 1;
      if (ch === "}") {
        depth -= 1;
        if (depth === 0) return { start, end: i + 1 };
      }
    }
    return null;
  }

  // Substitui o literal de uma chave dentro de um bloco JS.
  function replaceObjectKeyLiteral(block, key, newLiteral) {
    const keyRx = new RegExp(`(\\b${escapeRegExp(key)}\\s*:\\s*)`, "g");
    let match;
    let targetMatch = null;

    while ((match = keyRx.exec(block)) !== null) {
      const prefix = block.slice(0, match.index);
      const quotes = (prefix.match(/(?<!\\)["'`]/g) || []).length;
      if (quotes % 2 === 0) {
        targetMatch = match;
        break;
      }
    }
    if (!targetMatch) return null;

    let i = targetMatch.index + targetMatch[0].length;
    while (i < block.length && /\s/.test(block[i])) i += 1;

    const firstChar = block[i];
    let end = i;

    if (firstChar === "{" || firstChar === "[") {
      const openChar = firstChar;
      const closeChar = openChar === "{" ? "}" : "]";
      let depth = 0;
      let quote = null;
      let escaped = false;

      for (; end < block.length; end += 1) {
        const ch = block[end];
        if (quote) {
          if (escaped) escaped = false;
          else if (ch === "\\") escaped = true;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'" || ch === "`") {
          quote = ch;
          continue;
        }
        if (ch === openChar) depth += 1;
        if (ch === closeChar) {
          depth -= 1;
          if (depth === 0) {
            end += 1;
            break;
          }
        }
      }
    } else if (firstChar === '"' || firstChar === "'" || firstChar === "`") {
      const quoteChar = firstChar;
      let escaped = false;
      end += 1;
      for (; end < block.length; end += 1) {
        const ch = block[end];
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quoteChar) {
          end += 1;
          break;
        }
      }
    } else {
      while (end < block.length && !/[,\n}]/.test(block[end])) end += 1;
    }

    return block.slice(0, i) + newLiteral + block.slice(end);
  }

  // Atualiza apenas o bloco do step atual dentro do ficheiro existente.
  function updateExistingStepSource(source, stepLabel, editorKey, entries, meta) {
    const range = findStepBlockRange(source, stepLabel);
    if (!range) return null;

    let stepBlock = source.slice(range.start, range.end);

    if (meta.editors) {
      const updated = replaceObjectKeyLiteral(stepBlock, "Editors", formatBooleanMapLiteral(EDITOR_KEYS, meta.editors));
      if (updated) stepBlock = updated;
    }
    if (meta.outputs) {
      const updated = replaceObjectKeyLiteral(stepBlock, "Outputs", formatBooleanMapLiteral(OUTPUT_KEYS, meta.outputs));
      if (updated) stepBlock = updated;
    }
    if (typeof meta.consoleInput === "boolean") {
      const updated = replaceObjectKeyLiteral(stepBlock, "ConsoleInput", String(meta.consoleInput));
      if (updated) stepBlock = updated;
    }
    if (typeof meta.description === "string") {
      const updated = replaceObjectKeyLiteral(stepBlock, "Description", `"${escapeJsString(meta.description)}"`);
      if (updated) stepBlock = updated;
    }

    const solMatch = /Solutions\s*:\s*\{[\s\S]*?Editors\s*:\s*\{/.exec(stepBlock);
    if (!solMatch) return null;

    const editorsStart = solMatch.index + solMatch[0].length;
    const beforeEditors = stepBlock.slice(0, editorsStart);
    const fromEditors = stepBlock.slice(editorsStart);
    const updatedEditors = replaceObjectKeyLiteral(fromEditors, editorKey, formatEditorSolutionLiteral(entries));
    if (!updatedEditors) return null;

    stepBlock = beforeEditors + updatedEditors;
    return source.slice(0, range.start) + stepBlock + source.slice(range.end);
  }

  // Dispara download local de um ficheiro.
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

  function createController(ctx) {
    const {
      editorsTogglesEl,
      outputsTogglesEl,
      descriptionInputEl,
      totalStepsWrapEl,
      totalStepsInputEl,
      generateStepsBtnEl,
      updateStepsBtnEl,
      saveBarEl,
      saveBtnEl,
      statusEl,
      applyConsoleInputState,
      getActiveStepIndex,
      getChallengeSteps,
      getChallengeStepByIndex,
      isStepEditable,
      getActiveTab,
      codeState,
      syncCodeStateFromEditor,
      computeStepDeltaEntries,
      configureTabsForStep,
      renderCurrentStep,
      goToStep,
      getCurrentProjectRelPath,
      getFileHandle,
      setFileHandle
    } = ctx;

    // Botoes `Editors` (HTML, CSS, JS, JSX, PY).
    function buildEditorToggleButtons(stepData) {
      if (!editorsTogglesEl) return;
      stepData.Editors = stepData.Editors && typeof stepData.Editors === "object" ? stepData.Editors : {};
      editorsTogglesEl.replaceChildren();

      EDITOR_KEYS.forEach((key) => {
        const isOn = Boolean(stepData.Editors[key]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `author-lang-btn${isOn ? " is-on" : ""}`;
        btn.textContent = key;
        btn.setAttribute("aria-pressed", String(isOn));
        btn.addEventListener("click", () => {
          stepData.Editors[key] = !Boolean(stepData.Editors[key]);
          configureTabsForStep?.(stepData);
          buildEditorToggleButtons(stepData);
          setStatus(statusEl, `Editors.${key} = ${stepData.Editors[key]} (por guardar).`);
        });
        editorsTogglesEl.appendChild(btn);
      });
    }

    // Botoes `Outputs` (Preview, Console) + toggle `Input` (`ConsoleInput`).
    function buildOutputToggleButtons(stepData) {
      if (!outputsTogglesEl) return;
      stepData.Outputs = stepData.Outputs && typeof stepData.Outputs === "object" ? stepData.Outputs : {};
      if (typeof stepData.ConsoleInput !== "boolean") stepData.ConsoleInput = false;
      outputsTogglesEl.replaceChildren();

      OUTPUT_KEYS.forEach((key) => {
        const isOn = Boolean(stepData.Outputs[key]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `author-output-btn${isOn ? " is-on" : ""}`;
        btn.textContent = key;
        btn.setAttribute("aria-pressed", String(isOn));
        btn.addEventListener("click", () => {
          stepData.Outputs[key] = !Boolean(stepData.Outputs[key]);
          configureTabsForStep?.(stepData);
          buildOutputToggleButtons(stepData);
          setStatus(statusEl, `Outputs.${key} = ${stepData.Outputs[key]} (por guardar).`);
        });
        outputsTogglesEl.appendChild(btn);
      });

      const inputOn = Boolean(stepData.ConsoleInput);
      const inputBtn = document.createElement("button");
      inputBtn.type = "button";
      inputBtn.className = `author-input-btn${inputOn ? " is-on" : ""}`;
      inputBtn.textContent = "Input";
      inputBtn.setAttribute("aria-pressed", String(inputOn));
      inputBtn.addEventListener("click", () => {
        stepData.ConsoleInput = !Boolean(stepData.ConsoleInput);
        applyConsoleInputState?.(stepData.ConsoleInput);
        buildOutputToggleButtons(stepData);
        setStatus(statusEl, `ConsoleInput = ${stepData.ConsoleInput} (por guardar).`);
      });
      outputsTogglesEl.appendChild(inputBtn);
    }

    // Sincroniza os controlos de autoria com o step ativo.
    function sync(stepData) {
      const editable = Boolean(stepData && isStepEditable?.(stepData));
      const steps = getChallengeSteps?.() || [];

      if (saveBarEl) saveBarEl.hidden = !editable;
      if (saveBtnEl) saveBtnEl.disabled = !editable;
      if (!editable) setStatus(statusEl, "");

      if (editorsTogglesEl) {
        editorsTogglesEl.hidden = !editable;
        if (editable) buildEditorToggleButtons(stepData);
      }
      if (outputsTogglesEl) {
        outputsTogglesEl.hidden = !editable;
        if (editable) buildOutputToggleButtons(stepData);
      }
      if (descriptionInputEl) {
        descriptionInputEl.hidden = !editable;
        descriptionInputEl.value = editable ? String(stepData.Description ?? "") : "";
      }
      if (totalStepsWrapEl && totalStepsInputEl) {
        totalStepsWrapEl.hidden = !editable;
        totalStepsInputEl.value = String(Math.max(1, steps.length));
      }
    }

    // Aplica o novo numero de steps em memoria preservando os passos existentes.
    function resizeStepsInMemory(targetTotal) {
      const steps = getChallengeSteps?.() || [];
      while (steps.length < targetTotal) {
        steps.push(createEmptyStep(steps.length + 1));
      }
      if (steps.length > targetTotal) {
        steps.length = targetTotal;
      }
      steps.forEach((step, idx) => {
        if (step && typeof step === "object") step.Step = String(idx + 1);
      });
      return steps;
    }

    // Botao "Gerar": cria sempre um ficheiro base novo com N steps e ConsoleInput: false.
    function generateStepsFile() {
      const totalSteps = Math.max(1, parseInt(totalStepsInputEl?.value, 10) || 1);
      triggerDownload("challenge-data.js", buildTemplateChallengeSource(totalSteps));
      setStatus(statusEl, `Gerado novo challenge-data.js com ${totalSteps} steps.`, "is-ok");
    }

    // Botao "Atualizar": sincroniza o editor ativo, incrementa +10 nas linhas vazias, redimensiona e descarrega.
    function updateStepsFile() {
      const idx = getActiveStepIndex?.() ?? 0;
      const steps = getChallengeSteps?.() || [];
      const targetTotal = Math.max(1, parseInt(totalStepsInputEl?.value, 10) || 1);

      if (targetTotal < steps.length) {
        const confirmed = window.confirm(
          `Reduzir de ${steps.length} para ${targetTotal} steps vai remover os steps ${targetTotal + 1} a ${steps.length}. Continuar?`
        );
        if (!confirmed) {
          if (totalStepsInputEl) totalStepsInputEl.value = String(steps.length);
          return;
        }
      }

      // Garante que o codigo atual do editor nao se perde antes de serializar.
      syncCodeStateFromEditor?.();
      const activeStep = steps[idx];
      if (activeStep && isStepEditable?.(activeStep)) {
        const tabKey = String(getActiveTab?.() || "js").toUpperCase();
        const currentCode = codeState?.[tabKey.toLowerCase()] ?? "";
        const entries =
          computeStepDeltaEntries?.(idx, tabKey, currentCode, steps) || [{ line: String(idx + 1), value: currentCode }];
        activeStep.Solutions = activeStep.Solutions && typeof activeStep.Solutions === "object" ? activeStep.Solutions : {};
        activeStep.Solutions.Editors =
          activeStep.Solutions.Editors && typeof activeStep.Solutions.Editors === "object"
            ? activeStep.Solutions.Editors
            : {};
        activeStep.Solutions.Editors[tabKey] = entries.length === 1 ? entries[0] : entries;
      }

      const resized = resizeStepsInMemory(targetTotal);
      const source = buildResizedChallengeSource(resized, targetTotal);

      // Marca em memoria que o incremento de +10 em linhas vazias ja foi aplicado neste ciclo.
      resized.forEach((step) => {
        if (step && typeof step === "object") step._lineBumped10 = true;
      });

      triggerDownload("challenge-data.js", source);
      setStatus(statusEl, `Atualizado para ${targetTotal} steps (+10 em linhas vazias).`, "is-ok");
      void goToStep?.(Math.min(idx, resized.length - 1));
    }

    // Botao "Guardar Solucao": guarda apenas a informacao do step atual como antes.
    async function saveCurrentStep() {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;

      syncCodeStateFromEditor?.();

      const steps = getChallengeSteps?.() || [];
      const stepLabel = String(stepData.Step ?? idx + 1);
      const tabKey = String(getActiveTab?.() || "js").toUpperCase();
      const currentCode = codeState?.[tabKey.toLowerCase()] ?? "";
      const entries =
        computeStepDeltaEntries?.(idx, tabKey, currentCode, steps) || [{ line: String(idx + 1), value: currentCode }];
      const projectRel = getCurrentProjectRelPath?.() || "";

      stepData.Editors = stepData.Editors && typeof stepData.Editors === "object" ? stepData.Editors : {};
      stepData.Outputs = stepData.Outputs && typeof stepData.Outputs === "object" ? stepData.Outputs : {};
      stepData.ConsoleInput = typeof stepData.ConsoleInput === "boolean" ? stepData.ConsoleInput : false;
      stepData.Solutions = stepData.Solutions && typeof stepData.Solutions === "object" ? stepData.Solutions : {};
      stepData.Solutions.Editors =
        stepData.Solutions.Editors && typeof stepData.Solutions.Editors === "object" ? stepData.Solutions.Editors : {};
      stepData.Solutions.Editors[tabKey] = entries.length === 1 ? entries[0] : entries;

      const meta = {
        editors: stepData.Editors,
        outputs: stepData.Outputs,
        consoleInput: stepData.ConsoleInput,
        description: stepData.Description ?? ""
      };

      setStatus(statusEl, `A guardar Step ${stepLabel}...`);

      try {
        const res = await fetch("/api/save-challenge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            project: projectRel,
            step: stepLabel,
            editor: tabKey,
            entries,
            ...meta
          })
        });
        if (res.ok) {
          setStatus(statusEl, `Guardado no servidor (Step ${stepLabel}).`, "is-ok");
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
          const updatedText = updateExistingStepSource(await file.text(), stepLabel, tabKey, entries, meta);
          if (!updatedText) {
            setStatus(statusEl, `Step ${stepLabel} nao encontrado no ficheiro escolhido.`, "is-error");
            return;
          }
          const writable = await handle.createWritable();
          await writable.write(updatedText);
          await writable.close();
          setStatus(statusEl, `Guardado em ${handle.name} (Step ${stepLabel}).`, "is-ok");
          return;
        } catch (err) {
          if (err?.name === "AbortError") {
            setStatus(statusEl, "Selecao de ficheiro cancelada.");
            return;
          }
          setStatus(statusEl, `Erro ao gravar: ${err.message}`, "is-error");
          return;
        }
      }

      setStatus(statusEl, "Browser sem escrita direta; use Chrome/Edge ou servidor local.", "is-error");
    }

    descriptionInputEl?.addEventListener("input", () => {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;
      stepData.Description = descriptionInputEl.value;
      renderCurrentStep?.(stepData, idx);
    });

    totalStepsInputEl?.addEventListener("change", () => {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;

      const targetTotal = Math.max(1, parseInt(totalStepsInputEl.value, 10) || 1);
      const steps = resizeStepsInMemory(targetTotal);
      void goToStep?.(Math.min(idx, steps.length - 1));
    });

    generateStepsBtnEl?.addEventListener("click", generateStepsFile);
    updateStepsBtnEl?.addEventListener("click", updateStepsFile);
    saveBtnEl?.addEventListener("click", () => void saveCurrentStep());

    return { sync, saveCurrentStep, generateStepsFile, updateStepsFile };
  }

  window.PainelGuardar = { createController };
})();