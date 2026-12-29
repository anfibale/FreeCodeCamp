// Ficheiro: Painel/Steps/steps.js
// Finalidade: Renderizacao do seletor e enunciado de steps e navegacao entre steps.

(() => {
  function renderStepPicker(ctx) {
    const {
      stepPickerEl,
      getChallengeSteps,
      activeStepIndex,
      onSelectStep
    } = ctx;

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
      btn.addEventListener("click", () => onSelectStep?.(idx));
      stepPickerEl.appendChild(btn);
    });
  }

  function renderDescriptionNodes(description = "") {
    const fragment = document.createDocumentFragment();
    const blocks = String(description)
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);

    const codeLineRx =
      /^(<\/?[a-z0-9]+[^>]*>|Welcome to freeCodeCamp|Full-Stack Curriculum|Learn the skills to become a full-stack developer|Introduction to JavaScript|JavaScript adds interactivity to a webpage)$/i;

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

  function renderCurrentChallengeStep(ctx, stepData, index) {
    const {
      stepListEl,
      stepScrollAreaEl,
      syncStepScrollIndicator
    } = ctx;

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
    requestAnimationFrame(() => syncStepScrollIndicator?.());
  }

  async function goToStep(index, ctx) {
    const {
      getChallengeSteps,
      getChallengeStepByIndex,
      getLastStepIndex,
      setActiveStepIndex,
      codeState,
      buildCodeStateUpToStep,
      resetActiveBreakpoint,
      renderPicker,
      renderStep,
      applyEditorEditableState,
      isStepEditable,
      applyConsoleInputState,
      isConsoleInputEnabled,
      setSaveStatus,
      configureTabsForStep,
      onEnterLastStep,
      onLeaveLastStep,
      executeRunCode,
      updateBreakpointUi
    } = ctx;

    const steps = getChallengeSteps();
    if (!steps.length) return;

    const clampedIndex = Math.max(0, Math.min(index, steps.length - 1));
    setActiveStepIndex?.(clampedIndex);

    const stepData = getChallengeStepByIndex(clampedIndex);
    const onLast = clampedIndex === getLastStepIndex();

    Object.assign(codeState, buildCodeStateUpToStep(clampedIndex, steps));
    resetActiveBreakpoint?.();

    renderPicker?.();
    renderStep?.(stepData, clampedIndex);
    applyEditorEditableState?.(isStepEditable(stepData));
    applyConsoleInputState?.(isConsoleInputEnabled(stepData));
    setSaveStatus?.("");
    configureTabsForStep?.(stepData);

    if (onLast) {
      onEnterLastStep?.();
    } else {
      onLeaveLastStep?.();
    }

    await executeRunCode?.();
    updateBreakpointUi?.();
  }

  window.PainelSteps = {
    renderStepPicker,
    renderDescriptionNodes,
    renderCurrentChallengeStep,
    goToStep
  };
})();