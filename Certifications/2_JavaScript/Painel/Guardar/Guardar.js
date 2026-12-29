// Ficheiro: Painel/Guardar/Guardar.js
// Finalidade: Controlos de autoria (em todos os steps editaveis) e gravacao/criacao
// de `challenge-data.js` com `Editors`, `Outputs`, `Description` e `Solutions.Editors`.

(() => {
  // Chaves suportadas para os dois grupos de toggles e para a estrutura `Editors`.
  const EDITOR_KEYS = ["HTML", "CSS", "JS", "JSX", "PY"];
  const OUTPUT_KEYS = ["Preview", "Console"];

  // Atualiza o texto e a classe visual do estado de gravacao.
  function setStatus(statusEl, message, kind = "") {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.classList.remove("is-ok", "is-error");
    if (kind) statusEl.classList.add(kind);
  }

  // Escapa caracteres especiais para gerar literais JS validos.
  function escapeJsString(value) {
    return String(value ?? "")
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/\\/g, "\\\\")
      .replace(/"/g, '\\"')
      .replace(/\n/g, "\\n");
  }

  // Formata o delta de linhas para `Solutions.Editors.<KEY>`.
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
    const parts = keys.map((key) => `${key}: ${Boolean(source[key])}`);
    return `{ ${parts.join(", ")} }`;
  }

  // Escapa caracteres especiais para usar em Expressao Regular.
  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  // Gera um objeto step com a estrutura exata pretendida para `challenge-data.js`.
  function buildStepObject(stepNumber, stepData = {}, activeEditorKey = "JS", activeEntries = null) {
    const editors = {
      HTML: Boolean(stepData.Editors?.HTML),
      CSS: Boolean(stepData.Editors?.CSS),
      JS: stepData.Editors?.JS !== undefined ? Boolean(stepData.Editors.JS) : true,
      JSX: Boolean(stepData.Editors?.JSX),
      PY: Boolean(stepData.Editors?.PY)
    };

    const outputs = {
      Preview: Boolean(stepData.Outputs?.Preview),
      Console: stepData.Outputs?.Console !== undefined ? Boolean(stepData.Outputs.Console) : true
    };

    const existingSolEditors = stepData.Solutions?.Editors || {};
    const solEditors = {
      HTML: existingSolEditors.HTML ?? { line: "1", value: "" },
      CSS: existingSolEditors.CSS ?? "",
      JS: existingSolEditors.JS ?? "",
      JSX: existingSolEditors.JSX ?? "",
      PY: existingSolEditors.PY ?? ""
    };

    if (activeEntries && activeEditorKey) {
      solEditors[activeEditorKey] =
        activeEntries.length === 1 ? activeEntries[0] : activeEntries;
    }

    return {
      Type: stepData.Type || "Lab",
      Step: String(stepNumber),
      Description: String(stepData.Description ?? ""),
      Editors: editors,
      Editable: typeof stepData.Editable === "boolean" ? stepData.Editable : true,
      Outputs: outputs,
      ConsoleInput: typeof stepData.ConsoleInput === "boolean" ? stepData.ConsoleInput : true,
      Status: Boolean(stepData.Status),
      Solutions: {
        Editors: solEditors,
        Outputs: {
          Preview: stepData.Solutions?.Outputs?.Preview ?? "",
          Console: stepData.Solutions?.Outputs?.Console ?? ""
        }
      }
    };
  }

  // Serializa um step individual com indentacao limpa igual ao formato do projeto.
  function serializeStepLiteral(stepObj) {
    const sol = stepObj.Solutions?.Editors || {};
    const formatSolField = (key) => {
      const val = sol[key];
      if (Array.isArray(val)) return formatEditorSolutionLiteral(val, "        ");
      if (val && typeof val === "object") {
        return `{ line: "${escapeJsString(val.line)}", value: "${escapeJsString(val.value)}" }`;
      }
      return `"${escapeJsString(val ?? "")}"`;
    };

    return [
      "  {",
      `    Type: "${escapeJsString(stepObj.Type)}",`,
      `    Step: "${escapeJsString(stepObj.Step)}",`,
      `    Description: "${escapeJsString(stepObj.Description)}",`,
      `    Editors: ${formatBooleanMapLiteral(EDITOR_KEYS, stepObj.Editors)},`,
      `    Editable: ${Boolean(stepObj.Editable)},`,
      `    Outputs: ${formatBooleanMapLiteral(OUTPUT_KEYS, stepObj.Outputs)},`,
      `    ConsoleInput: ${Boolean(stepObj.ConsoleInput)},`,
      `    Status: ${Boolean(stepObj.Status)},`,
      "    Solutions: {",
      "      Editors: {",
      `        HTML: ${formatSolField("HTML")},`,
      `        CSS: ${formatSolField("CSS")},`,
      `        JS: ${formatSolField("JS")},`,
      `        JSX: ${formatSolField("JSX")},`,
      `        PY: ${formatSolField("PY")}`,
      "      },",
      "      Outputs: {",
      `        Preview: "${escapeJsString(stepObj.Solutions?.Outputs?.Preview ?? "")}",`,
      `        Console: "${escapeJsString(stepObj.Solutions?.Outputs?.Console ?? "")}"`,
      "      }",
      "    }",
      "  }"
    ].join("\n");
  }

  // Gera o conteudo completo de `challenge-data.js` com `totalSteps` steps.
  function buildChallengeFileSource(stepsInMemory, totalSteps, activeIdx, activeEditorKey, activeEntries) {
    const count = Math.max(1, Number(totalSteps) || stepsInMemory.length || 1);
    const serializedSteps = [];

    for (let i = 0; i < count; i += 1) {
      const existing = stepsInMemory[i] || {};
      const entriesForStep = i === activeIdx ? activeEntries : null;
      const stepObj = buildStepObject(i + 1, existing, activeEditorKey, entriesForStep);
      serializedSteps.push(serializeStepLiteral(stepObj));
    }

    return [
      "// .js",
      "// Ficheiro: challenge-data.js",
      "// Finalidade: Define os passos do workshop/lab em window.CHALLENGE.",
      "",
      "window.CHALLENGE = [",
      serializedSteps.join(",\n"),
      "];",
      ""
    ].join("\n");
  }

  // Localiza o intervalo `{ ... }` de um step no codigo fonte existente.
  function findStepBlockRange(source, stepLabel) {
    const stepRx = new RegExp(`Step:\\s*["']${escapeRegExp(stepLabel)}["']`);
    const stepMatch = stepRx.exec(source);
    if (!stepMatch) return null;

    let start = source.lastIndexOf("{", stepMatch.index);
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

  // Atualiza o step existente em `source`, ou recria o ficheiro completo se o step nao existir.
  function updateOrRebuildChallengeSource(source, context) {
    const { steps, idx, stepLabel, editorKey, entries, meta, totalSteps } = context;
    const range = findStepBlockRange(source, stepLabel);

    // Se o ficheiro em disco ainda nao tem este step (ex.: Step 15), recria com o total de steps.
    if (!range) {
      return buildChallengeFileSource(steps, totalSteps, idx, editorKey, entries);
    }

    let stepBlock = source.slice(range.start, range.end);

    if (meta.editors) {
      const updated = replaceObjectKeyLiteral(stepBlock, "Editors", formatBooleanMapLiteral(EDITOR_KEYS, meta.editors));
      if (updated) stepBlock = updated;
    }
    if (meta.outputs) {
      const updated = replaceObjectKeyLiteral(stepBlock, "Outputs", formatBooleanMapLiteral(OUTPUT_KEYS, meta.outputs));
      if (updated) stepBlock = updated;
    }
    if (typeof meta.description === "string") {
      const updated = replaceObjectKeyLiteral(stepBlock, "Description", `"${escapeJsString(meta.description)}"`);
      if (updated) stepBlock = updated;
    }

    const solMatch = /Solutions\s*:\s*\{[\s\S]*?Editors\s*:\s*\{/.exec(stepBlock);
    if (!solMatch) {
      return buildChallengeFileSource(steps, totalSteps, idx, editorKey, entries);
    }

    const editorsStart = solMatch.index + solMatch[0].length;
    const beforeEditors = stepBlock.slice(0, editorsStart);
    const fromEditors = stepBlock.slice(editorsStart);
    const updatedEditors = replaceObjectKeyLiteral(fromEditors, editorKey, formatEditorSolutionLiteral(entries));

    if (!updatedEditors) {
      return buildChallengeFileSource(steps, totalSteps, idx, editorKey, entries);
    }

    stepBlock = beforeEditors + updatedEditors;
    return source.slice(0, range.start) + stepBlock + source.slice(range.end);
  }

  // Dispara download de fallback para `challenge-data.js`.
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

  // Cria o controlador de autoria e gravacao.
  function createController(ctx) {
    const {
      editorsTogglesEl,
      outputsTogglesEl,
      descriptionInputEl,
      totalStepsWrapEl,
      totalStepsInputEl,
      saveBarEl,
      saveBtnEl,
      statusEl,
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
      setFileHandle,
      getRawSource
    } = ctx;

    // Quadrado verde (esquerda): regista em `stepData.Editors`.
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
        btn.title = `Editors.${key}: ${isOn ? "true" : "false"}`;

        btn.addEventListener("click", () => {
          stepData.Editors[key] = !Boolean(stepData.Editors[key]);
          configureTabsForStep?.(stepData);
          buildEditorToggleButtons(stepData);
          setStatus(statusEl, `Editors.${key} = ${stepData.Editors[key]} (por guardar).`);
        });

        editorsTogglesEl.appendChild(btn);
      });
    }

    // Quadrado verde (direita): regista em `stepData.Outputs`.
    function buildOutputToggleButtons(stepData) {
      if (!outputsTogglesEl) return;
      stepData.Outputs = stepData.Outputs && typeof stepData.Outputs === "object" ? stepData.Outputs : {};
      outputsTogglesEl.replaceChildren();

      OUTPUT_KEYS.forEach((key) => {
        const isOn = Boolean(stepData.Outputs[key]);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `author-output-btn${isOn ? " is-on" : ""}`;
        btn.textContent = key;
        btn.setAttribute("aria-pressed", String(isOn));
        btn.title = `Outputs.${key}: ${isOn ? "true" : "false"}`;

        btn.addEventListener("click", () => {
          stepData.Outputs[key] = !Boolean(stepData.Outputs[key]);
          configureTabsForStep?.(stepData);
          buildOutputToggleButtons(stepData);
          setStatus(statusEl, `Outputs.${key} = ${stepData.Outputs[key]} (por guardar).`);
        });

        outputsTogglesEl.appendChild(btn);
      });
    }

    // Sincroniza os controlos em QUALQUER step onde `Editable !== false`.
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

    // Guarda o step atual (ou cria/reconstroi `challenge-data.js` com o numero de steps definido).
    async function saveCurrentStep() {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;

      syncCodeStateFromEditor?.();

      const steps = getChallengeSteps?.() || [];
      const totalSteps = Math.max(1, parseInt(totalStepsInputEl?.value, 10) || steps.length || 1);
      const stepLabel = String(stepData.Step ?? idx + 1);
      const tabKey = String(getActiveTab?.() || "js").toUpperCase();
      const currentCode = codeState?.[tabKey.toLowerCase()] ?? "";
      const entries =
        computeStepDeltaEntries?.(idx, tabKey, currentCode, steps) || [{ line: "1", value: currentCode }];
      const projectRel = getCurrentProjectRelPath?.() || "";

      stepData.Editors = stepData.Editors && typeof stepData.Editors === "object" ? stepData.Editors : {};
      stepData.Outputs = stepData.Outputs && typeof stepData.Outputs === "object" ? stepData.Outputs : {};
      stepData.Solutions = stepData.Solutions && typeof stepData.Solutions === "object" ? stepData.Solutions : {};
      stepData.Solutions.Editors =
        stepData.Solutions.Editors && typeof stepData.Solutions.Editors === "object" ? stepData.Solutions.Editors : {};
      stepData.Solutions.Editors[tabKey] = entries.length === 1 ? entries[0] : entries;

      const meta = {
        editors: stepData.Editors,
        outputs: stepData.Outputs,
        description: stepData.Description ?? ""
      };

      const payload = {
        project: projectRel,
        step: stepLabel,
        editor: tabKey,
        entries,
        ...meta,
        totalSteps
      };

      setStatus(statusEl, `A guardar Step ${stepLabel} (${totalSteps} steps)...`);

      // 1) Servidor local (se existir).
      try {
        const res = await fetch("/api/save-challenge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          setStatus(statusEl, `Guardado no servidor (Step ${stepLabel}, total ${totalSteps}).`, "is-ok");
          return;
        }
      } catch {
        // Sem servidor local.
      }

      // 2) Gravacao direta via File System Access API.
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
          const updatedText = updateOrRebuildChallengeSource(await file.text(), {
            steps,
            idx,
            stepLabel,
            editorKey: tabKey,
            entries,
            meta,
            totalSteps
          });
          const writable = await handle.createWritable();
          await writable.write(updatedText);
          await writable.close();
          setStatus(statusEl, `Guardado em ${handle.name} (Step ${stepLabel}, total ${totalSteps}).`, "is-ok");
          return;
        } catch (err) {
          if (err.name === "AbortError") {
            setStatus(statusEl, "Selecao de ficheiro cancelada.");
            return;
          }
          setStatus(statusEl, `Erro ao gravar: ${err.message}`, "is-error");
          return;
        }
      }

      // 3) Criacao/download de `challenge-data.js` com o numero de steps definido.
      const generatedSource = buildChallengeFileSource(steps, totalSteps, idx, tabKey, entries);
      triggerDownload("challenge-data.js", generatedSource);
      setStatus(statusEl, `Criado challenge-data.js com ${totalSteps} steps.`, "is-ok");
    }

    // Atualiza `Description` em tempo real no step atual.
    descriptionInputEl?.addEventListener("input", () => {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;
      stepData.Description = descriptionInputEl.value;
      renderCurrentStep?.(stepData, idx);
    });

    // Ajusta o total de steps em `window.CHALLENGE` e navega para um indice valido.
    totalStepsInputEl?.addEventListener("change", () => {
      const idx = getActiveStepIndex?.() ?? 0;
      const stepData = getChallengeStepByIndex?.(idx);
      if (!stepData || !isStepEditable?.(stepData)) return;

      const steps = getChallengeSteps?.() || [];
      const targetTotal = Math.max(1, parseInt(totalStepsInputEl.value, 10) || 1);

      while (steps.length < targetTotal) {
        steps.push(buildStepObject(steps.length + 1, { Editable: true }));
      }
      if (steps.length > targetTotal) {
        steps.length = targetTotal;
      }

      void goToStep?.(Math.min(idx, steps.length - 1));
    });

    saveBtnEl?.addEventListener("click", () => {
      void saveCurrentStep();
    });

    return { sync, saveCurrentStep };
  }

  window.PainelGuardar = { createController };
})();