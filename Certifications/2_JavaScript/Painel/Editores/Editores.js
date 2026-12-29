// Ficheiro: Painel/Editores/Editores.js
// Finalidade: Gestao de editores, numeracao de linhas, abas e estado de edicao.

(() => {
  function createController(ctx) {
    const {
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
      getActiveConsoleInputEnabled,
      getActiveStepEditable,
      setActiveStepEditable,
      getBpBridge,
      onBeforeTabSwitch
    } = ctx;

    let activeEditorTab = null;
    let focusTimeoutId = null;
    let lineMeasureEl = null;

    function getActiveTab() {
      return activeEditorTab;
    }

    function setActiveTab(tab) {
      activeEditorTab = tab;
    }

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
      const innerWidth = Math.max(
        40,
        editorTextarea.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      );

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

      const bpBridge = getBpBridge?.();
      const meta = bpBridge?.getLineMeta?.() || {
        showBpColors: false,
        reachedMaxLine: -1,
        bpLines: new Set()
      };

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

        if (meta.showBpColors && meta.bpLines.has(lineNum)) {
          row.classList.add("is-breakpoint");
        }
        if (meta.showBpColors && meta.reachedMaxLine > 0 && lineNum <= meta.reachedMaxLine && meta.bpLines.has(lineNum)) {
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
      if (!canSave) setSaveStatus?.("");
    }

    function applyEditorEditableState(editable) {
      const isEditable = Boolean(editable);
      setActiveStepEditable?.(isEditable);
      const readOnly = !isEditable;

      if (editorTextarea) {
        editorTextarea.readOnly = readOnly;
        editorTextarea.setAttribute("aria-readonly", String(readOnly));
      }
      editorWrapperEl?.classList.toggle("is-readonly", readOnly);
      applySaveBarEditableState(isEditable);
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
      if (!getActiveStepEditable?.()) return;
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
      onBeforeTabSwitch?.(targetTab);
      activeEditorTab = targetTab;

      editorTabs.forEach((btn) => {
        const isActive = !btn.hidden && btn.dataset.editorTab === targetTab;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      if (activeEditorLabel) {
        activeEditorLabel.textContent = editorLabels?.[targetTab] || "Editor";
      }

      if (editorTextarea) {
        editorTextarea.value = codeState[targetTab] ?? "";
        editorTextarea.scrollTop = 0;
      }

      getBpBridge?.()?.refreshBreakpoints?.({ resetPosition: true });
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

      applyConsoleInputState?.(getActiveConsoleInputEnabled?.());
      if (activeOutputLabel) {
        activeOutputLabel.textContent = isConsole ? "Console" : "Preview";
      }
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
    }

    return {
      getActiveTab,
      setActiveTab,
      ensureLineMeasureElement,
      updateLineNumbers,
      applySaveBarEditableState,
      applyEditorEditableState,
      focusOutputPane,
      syncCodeStateFromEditor,
      isOutputTabAvailable,
      switchEditorTab,
      switchOutputTab,
      configureTabsForStep
    };
  }

  window.PainelEditores = { createController };
})();