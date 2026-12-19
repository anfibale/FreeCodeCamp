const codeEditor = document.getElementById("code-editor");
const consoleOutput = document.getElementById("console-output");
const runBtn = document.getElementById("run-btn");
const breakpointBtn = document.getElementById("breakpoint-btn");
const clearBtn = document.getElementById("clear-btn");
const bpStatus = document.getElementById("breakpoint-status");

let debugSession = null;

function appendLine(text, isError = false) {
  const line = document.createElement("div");
  line.className = isError ? "console-line error" : "console-line";
  line.textContent = text;
  consoleOutput.appendChild(line);
  consoleOutput.scrollTop = consoleOutput.scrollHeight;
}

function formatArg(arg) {
  if (typeof arg === "string") return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

function findConsoleLogStarts(code) {
  const starts = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // Comentário de linha
    if (ch === "/" && next === "/") {
      i += 2;
      while (i < len && code[i] !== "\n") i++;
      continue;
    }

    // Comentário de bloco
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < len && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      continue;
    }

    // Strings / template literals
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i++;
      while (i < len) {
        if (code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    // console.log(
    if (code.startsWith("console.log", i)) {
      const prev = i > 0 ? code[i - 1] : "";
      const isBoundary = !/[A-Za-z0-9_$]/.test(prev);
      let j = i + "console.log".length;
      while (j < len && /\s/.test(code[j])) j++;
      if (isBoundary && code[j] === "(") {
        starts.push(i);
        i = j + 1;
        continue;
      }
    }

    i++;
  }

  return starts;
}

function findMatchingParen(code, openParenIndex) {
  let depth = 0;
  let i = openParenIndex;
  const len = code.length;

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    if (ch === "/" && next === "/") {
      i += 2;
      while (i < len && code[i] !== "\n") i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < len && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i++;
      while (i < len) {
        if (code[i] === "\\") {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (ch === "(") depth++;
    else if (ch === ")") {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

function buildSteps(code) {
  const starts = findConsoleLogStarts(code);
  if (starts.length === 0) {
    return [{ code, label: "fim", isLast: true }];
  }

  const steps = [];
  let cursor = 0;

  starts.forEach((startIdx, idx) => {
    const openParen = code.indexOf("(", startIdx);
    const closeParen = findMatchingParen(code, openParen);
    const endIdx = closeParen === -1 ? code.length : closeParen + 1;
    const chunk = code.slice(cursor, endIdx);
    steps.push({
      code: chunk,
      label: `breakpoint ${idx + 1}/${starts.length}`,
      isLast: idx === starts.length - 1
    });
    cursor = endIdx;
  });

  const rest = code.slice(cursor);
  if (rest.trim().length > 0) {
    steps.push({
      code: rest,
      label: "concluído",
      isLast: true
    });
  }

  return steps;
}

function updateStatus(text) {
  // Estado oculto
}

function createRunner(code) {
  // Usa um objeto de escopo isolado via `with` apenas dentro da sessão de debug local
  const state = Object.create(null);
  const fakeConsole = {
    log: (...args) => appendLine(args.map(formatArg).join(" ")),
    error: (...args) => appendLine(args.map(formatArg).join(" "), true),
    warn: (...args) => appendLine(args.map(formatArg).join(" "))
  };

  // Pré-declara let/const/var de topo como propriedades no state para persistirem entre passos
  const normalized = code.replace(/\b(let|const|var)\s+([A-Za-z_$][\w$]*)/g, "$2");
  const steps = buildSteps(code);
  const normalizedSteps = buildSteps(normalized);

  let stepIndex = 0;

  return {
    sourceCode: code,
    total: steps.length,
    stepNext() {
      if (stepIndex >= steps.length) {
        updateStatus("Execução concluída (todos os breakpoints atingidos).");
        return;
      }

      const current = normalizedSteps[stepIndex];
      const currentLabel = steps[stepIndex].label;
      stepIndex++;

      try {
        const fn = new Function(
          "__state__",
          "console",
          `with (__state__) {\n${current.code}\n}`
        );
        fn(state, fakeConsole);

        if (stepIndex >= steps.length) {
          updateStatus(`Concluído (${currentLabel}).`);
        } else {
          updateStatus(`Parado em ${currentLabel} — clica em "Próximo breakpoint" para continuar.`);
        }
      } catch (err) {
        appendLine(`${err.name}: ${err.message}`, true);
        updateStatus(`Erro em ${currentLabel}.`);
        stepIndex = steps.length;
      }
    }
  };
}

function runAllCode() {
  consoleOutput.innerHTML = "";
  const code = codeEditor.value;
  debugSession = createRunner(code);
  while (debugSession && bpStatus && !bpStatus.textContent.startsWith("Concluído") && !bpStatus.textContent.startsWith("Erro")) {
    const prev = consoleOutput.children.length;
    debugSession.stepNext();
    if (consoleOutput.children.length === prev && bpStatus.textContent.startsWith("Execução concluída")) break;
  }
  // Execução direta completa para o botão Executar
  consoleOutput.innerHTML = "";
  const state = Object.create(null);
  const fakeConsole = {
    log: (...args) => appendLine(args.map(formatArg).join(" ")),
    error: (...args) => appendLine(args.map(formatArg).join(" "), true),
    warn: (...args) => appendLine(args.map(formatArg).join(" "))
  };
  try {
    const normalized = code.replace(/\b(let|const|var)\s+([A-Za-z_$][\w$]*)/g, "$2");
    const fn = new Function("__state__", "console", `with (__state__) {\n${normalized}\n}`);
    fn(state, fakeConsole);
    const count = findConsoleLogStarts(code).length;
    updateStatus(`Executado até ao fim (${count} breakpoint(s) em console.log).`);
  } catch (err) {
    appendLine(`${err.name}: ${err.message}`, true);
    updateStatus("Erro na execução.");
  }
  debugSession = null;
}

function runToNextBreakpoint() {
  const code = codeEditor.value;
  if (!debugSession || debugSession.sourceCode !== code) {
    consoleOutput.innerHTML = "";
    debugSession = createRunner(code);
  }
  debugSession.stepNext();
}

if (runBtn && breakpointBtn && clearBtn && codeEditor && consoleOutput) {
  runBtn.addEventListener("click", runAllCode);
  breakpointBtn.addEventListener("click", runToNextBreakpoint);
  clearBtn.addEventListener("click", () => {
    consoleOutput.innerHTML = "";
    debugSession = null;
    updateStatus("Breakpoints: todos os console.log");
  });

  const count = findConsoleLogStarts(codeEditor.value).length;
  updateStatus(`Breakpoints definidos em ${count} console.log — usa "Próximo breakpoint" ou "Executar".`);
}

function syncEditorAndConsoleHeight() {
  if (!codeEditor || !consoleOutput) return;
  codeEditor.style.height = "auto";
  const targetHeight = Math.max(420, codeEditor.scrollHeight);
  codeEditor.style.height = `${targetHeight}px`;
  consoleOutput.style.height = `${targetHeight}px`;
}

if (codeEditor && consoleOutput) {
  codeEditor.addEventListener("input", syncEditorAndConsoleHeight);
  window.addEventListener("resize", syncEditorAndConsoleHeight);
  syncEditorAndConsoleHeight();
}

if (codeEditor) {
  codeEditor.readOnly = true;
  codeEditor.setAttribute("aria-readonly", "true");
}

const breakpointGutter = document.getElementById("breakpoint-gutter");

function getConsoleLogLines(code) {
  const starts = typeof findConsoleLogStarts === "function" ? findConsoleLogStarts(code) : [];
  const lines = new Set();
  starts.forEach((idx) => {
    const lineNum = code.slice(0, idx).split("\n").length;
    lines.add(lineNum);
  });
  return Array.from(lines).sort((a, b) => a - b);
}

function renderBreakpointDots(activeStepIndex = -1) {
  if (!codeEditor || !breakpointGutter) return;
  const code = codeEditor.value;
  const bpLines = getConsoleLogLines(code);
  const style = window.getComputedStyle(codeEditor);
  const lineHeight = parseFloat(style.lineHeight) || 21.6;
  const paddingTop = parseFloat(style.paddingTop) || 14.4;

  breakpointGutter.innerHTML = "";
  bpLines.forEach((lineNum, idx) => {
    const dot = document.createElement("span");
    dot.className = idx === activeStepIndex ? "bp-dot active" : "bp-dot";
    dot.style.top = `${paddingTop + (lineNum - 1) * lineHeight}px`;
    dot.title = `Breakpoint em console.log (linha ${lineNum})`;
    breakpointGutter.appendChild(dot);
  });
}

if (typeof syncEditorAndConsoleHeight === "function") {
  const origSync = syncEditorAndConsoleHeight;
  window.syncEditorAndConsoleHeight = function () {
    origSync();
    if (breakpointGutter && codeEditor) {
      breakpointGutter.style.height = codeEditor.style.height;
    }
    renderBreakpointDots(
      debugSession && typeof debugSession.currentStep === "number" ? debugSession.currentStep - 1 : -1
    );
  };
  syncEditorAndConsoleHeight();
}

if (breakpointBtn) {
  breakpointBtn.addEventListener("click", () => {
    const total = getConsoleLogLines(codeEditor.value).length;
    const current = debugSession ? Math.min(debugSession.currentStep || 0, total) : 0;
    renderBreakpointDots(current > 0 ? current - 1 : 0);
  });
}

if (runBtn) {
  runBtn.addEventListener("click", () => {
    renderBreakpointDots(-1);
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    renderBreakpointDots(-1);
  });
}

renderBreakpointDots(-1);

function forceFullEditorSync() {
  if (!codeEditor || !consoleOutput) return;

  codeEditor.style.height = "auto";
  const needed = Math.max(460, codeEditor.scrollHeight + 8);
  codeEditor.style.height = `${needed}px`;
  consoleOutput.style.height = `${needed}px`;

  if (typeof breakpointGutter !== "undefined" && breakpointGutter) {
    breakpointGutter.style.height = `${needed}px`;
  }

  if (typeof renderBreakpointDots === "function") {
    const activeIdx =
      debugSession && typeof debugSession.currentStep === "number"
        ? Math.max(0, debugSession.currentStep - 1)
        : -1;
    renderBreakpointDots(debugSession && debugSession.currentStep > 0 ? activeIdx : -1);
  }
}

window.syncEditorAndConsoleHeight = forceFullEditorSync;

window.addEventListener("load", () => {
  forceFullEditorSync();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(forceFullEditorSync);
  }
});

if (runBtn) runBtn.addEventListener("click", () => setTimeout(forceFullEditorSync, 0));
if (breakpointBtn) breakpointBtn.addEventListener("click", () => setTimeout(forceFullEditorSync, 0));
if (clearBtn) clearBtn.addEventListener("click", () => setTimeout(forceFullEditorSync, 0));

forceFullEditorSync();

function paintBreakpointProgress(mode = "step") {
  if (!breakpointGutter) return;
  const dots = Array.from(breakpointGutter.querySelectorAll(".bp-dot"));
  if (!dots.length) return;

  if (mode === "all") {
    dots.forEach((dot) => {
      dot.classList.remove("current");
      dot.classList.add("hit", "active");
    });
    return;
  }

  if (mode === "clear") {
    dots.forEach((dot) => {
      dot.classList.remove("hit", "active", "current");
    });
    return;
  }

  const reachedCount =
    consoleOutput ? consoleOutput.querySelectorAll(".console-line:not(.error)").length : 0;

  dots.forEach((dot, idx) => {
    dot.classList.remove("hit", "active", "current");
    if (idx < reachedCount) {
      dot.classList.add("hit", "active");
    }
    if (idx === reachedCount - 1) {
      dot.classList.add("current");
    }
  });
}

if (typeof renderBreakpointDots === "function") {
  const prevRender = renderBreakpointDots;
  window.renderBreakpointDots = function (activeStepIndex = -1) {
    prevRender(activeStepIndex);
    if (activeStepIndex === -1 && consoleOutput && consoleOutput.children.length === 0) {
      paintBreakpointProgress("clear");
    } else if (activeStepIndex === -1 && consoleOutput && consoleOutput.children.length > 0) {
      paintBreakpointProgress("all");
    } else {
      paintBreakpointProgress("step");
    }
  };
}

if (breakpointBtn) {
  breakpointBtn.addEventListener("click", () => {
    setTimeout(() => paintBreakpointProgress("step"), 0);
  });
}

if (runBtn) {
  runBtn.addEventListener("click", () => {
    setTimeout(() => paintBreakpointProgress("all"), 0);
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    setTimeout(() => paintBreakpointProgress("clear"), 0);
  });
}

setTimeout(() => {
  if (consoleOutput && consoleOutput.children.length > 0) {
    paintBreakpointProgress("all");
  } else {
    paintBreakpointProgress("clear");
  }
}, 0);

const prevBreakpointBtn = document.getElementById("prev-breakpoint-btn");
let bpHistory = [];
let bpCursor = 0;

function snapshotConsoleLines() {
  if (!consoleOutput) return [];
  return Array.from(consoleOutput.children).map((el) => ({
    text: el.textContent,
    isError: el.classList.contains("error")
  }));
}

function restoreConsoleLines(lines) {
  if (!consoleOutput) return;
  consoleOutput.innerHTML = "";
  lines.forEach((item) => appendLine(item.text, item.isError));
}

function syncBreakpointButtons() {
  if (prevBreakpointBtn) {
    prevBreakpointBtn.disabled = bpCursor <= 0;
  }
}

function runExactSteps(targetSteps) {
  const code = codeEditor.value;
  consoleOutput.innerHTML = "";
  const runner = createRunner(code);

  for (let i = 0; i < targetSteps; i++) {
    const prevCount = consoleOutput.children.length;
    runner.stepNext();
    if (consoleOutput.children.length === prevCount && i > 0) break;
  }

  debugSession = runner;
  bpCursor = targetSteps;

  if (typeof renderBreakpointDots === "function") {
    renderBreakpointDots(targetSteps > 0 ? targetSteps - 1 : -1);
  }
  if (typeof paintBreakpointProgress === "function") {
    if (targetSteps <= 0) paintBreakpointProgress("clear");
    else paintBreakpointProgress("step");
  }
  syncBreakpointButtons();
}

if (breakpointBtn) {
  breakpointBtn.addEventListener("click", () => {
    const total = typeof findConsoleLogStarts === "function"
      ? findConsoleLogStarts(codeEditor.value).length
      : 0;
    const nextStep = Math.min(bpCursor + 1, total || bpCursor + 1);
    bpHistory = bpHistory.slice(0, bpCursor);
    bpCursor = nextStep;
    bpHistory[bpCursor] = snapshotConsoleLines();
    if (typeof paintBreakpointProgress === "function") {
      setTimeout(() => paintBreakpointProgress("step"), 0);
    }
    syncBreakpointButtons();
  }, true);
}

if (prevBreakpointBtn) {
  prevBreakpointBtn.addEventListener("click", () => {
    if (bpCursor <= 0) {
      syncBreakpointButtons();
      return;
    }
    const target = bpCursor - 1;
    runExactSteps(target);
  });
}

if (runBtn) {
  runBtn.addEventListener("click", () => {
    const total = typeof findConsoleLogStarts === "function"
      ? findConsoleLogStarts(codeEditor.value).length
      : 0;
    bpCursor = total;
    syncBreakpointButtons();
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    bpHistory = [];
    bpCursor = 0;
    syncBreakpointButtons();
  });
}

syncBreakpointButtons();

function clearBreakpointHoverPreview() {
  if (!breakpointGutter) return;
  breakpointGutter.querySelectorAll(".bp-dot").forEach((dot) => {
    dot.classList.remove("preview", "hover");
  });
}

if (breakpointBtn) {
  breakpointBtn.addEventListener("mouseenter", clearBreakpointHoverPreview);
  breakpointBtn.addEventListener("mousemove", clearBreakpointHoverPreview);
}

function getTotalBreakpointsCount() {
  if (breakpointGutter) {
    const dotCount = breakpointGutter.querySelectorAll(".bp-dot").length;
    if (dotCount > 0) return dotCount;
  }
  if (typeof findConsoleLogStarts === "function" && codeEditor) {
    return findConsoleLogStarts(codeEditor.value).length;
  }
  return 0;
}

function getConsoleLinesCount() {
  if (!consoleOutput) return 0;
  return consoleOutput.querySelectorAll(".console-line:not(.error)").length;
}

function updateBreakpointNavState() {
  const total = getTotalBreakpointsCount();
  const lines = getConsoleLinesCount();

  if (typeof bpCursor === "number") {
    if (lines === 0) {
      bpCursor = 0;
    } else if (bpCursor < lines) {
      bpCursor = lines;
    }
  }

  const isEmpty = lines === 0 || (typeof bpCursor === "number" && bpCursor <= 0);
  const allReached = total > 0 && lines >= total;

  if (typeof prevBreakpointBtn !== "undefined" && prevBreakpointBtn) {
    prevBreakpointBtn.disabled = isEmpty;
    prevBreakpointBtn.setAttribute("aria-disabled", String(isEmpty));
  }

  if (typeof breakpointBtn !== "undefined" && breakpointBtn) {
    breakpointBtn.disabled = allReached;
    breakpointBtn.setAttribute("aria-disabled", String(allReached));
  }
}

const _prevSyncBreakpointButtons =
  typeof syncBreakpointButtons === "function" ? syncBreakpointButtons : null;

window.syncBreakpointButtons = function () {
  if (_prevSyncBreakpointButtons) {
    _prevSyncBreakpointButtons();
  }
  updateBreakpointNavState();
};

[runBtn, breakpointBtn, clearBtn].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("click", () => {
    setTimeout(updateBreakpointNavState, 0);
  });
});

if (typeof prevBreakpointBtn !== "undefined" && prevBreakpointBtn) {
  prevBreakpointBtn.addEventListener("click", () => {
    setTimeout(updateBreakpointNavState, 0);
  });
}

window.addEventListener("load", () => setTimeout(updateBreakpointNavState, 0));
setTimeout(updateBreakpointNavState, 0);


function syncBreakpointDotsWithMirror() {
  if (!codeEditor || !breakpointGutter) return;

  const editorStyles = window.getComputedStyle(codeEditor);
  const lineHeight = parseFloat(editorStyles.lineHeight) || 24;
  const paddingTop = parseFloat(editorStyles.paddingTop) || 0;

  // Espelho invisível com a mesma geometria do textarea para medir wrap real
  let mirror = document.getElementById("editor-wrap-mirror");
  if (!mirror) {
    mirror = document.createElement("div");
    mirror.id = "editor-wrap-mirror";
    mirror.setAttribute("aria-hidden", "true");
    document.body.appendChild(mirror);
  }

  const editorRect = codeEditor.getBoundingClientRect();
  mirror.style.position = "absolute";
  mirror.style.left = "-99999px";
  mirror.style.top = "0";
  mirror.style.visibility = "hidden";
  mirror.style.pointerEvents = "none";
  mirror.style.boxSizing = "border-box";
  mirror.style.width = `${codeEditor.clientWidth}px`;
  mirror.style.fontFamily = editorStyles.fontFamily;
  mirror.style.fontSize = editorStyles.fontSize;
  mirror.style.fontWeight = editorStyles.fontWeight;
  mirror.style.lineHeight = editorStyles.lineHeight;
  mirror.style.letterSpacing = editorStyles.letterSpacing;
  mirror.style.tabSize = editorStyles.tabSize;
  mirror.style.padding = editorStyles.padding;
  mirror.style.whiteSpace = "pre-wrap";
  mirror.style.wordBreak = "break-word";

  const lines = codeEditor.value.split("\n");
  mirror.innerHTML = "";

  const lineSpans = lines.map((lineText) => {
    const span = document.createElement("span");
    span.textContent = lineText.length ? lineText : " ";
    mirror.appendChild(span);
    mirror.appendChild(document.createTextNode("\n"));
    return span;
  });

  const logLineIndices = [];
  lines.forEach((line, idx) => {
    if (/^\s*console\.log\s*\(/.test(line)) {
      logLineIndices.push(idx);
    }
  });

  // Sincronizar alturas entre editor, calha e consola
  codeEditor.style.height = "auto";
  const mirrorHeight = mirror.scrollHeight || codeEditor.scrollHeight || 0;
  const targetHeight = Math.max(
    mirrorHeight,
    consoleOutput ? consoleOutput.scrollHeight || 0 : 0
  );
  codeEditor.style.height = `${targetHeight}px`;
  breakpointGutter.style.height = `${targetHeight}px`;
  if (consoleOutput) consoleOutput.style.height = `${targetHeight}px`;

  const mirrorRect = mirror.getBoundingClientRect();
  const reachedCount = consoleOutput
    ? consoleOutput.querySelectorAll(".console-line:not(.error)").length
    : 0;
  const allDone = logLineIndices.length > 0 && reachedCount >= logLineIndices.length;

  breakpointGutter.innerHTML = "";

  logLineIndices.forEach((lineIdx, bpIdx) => {
    const span = lineSpans[lineIdx];
    const spanRect = span.getBoundingClientRect();
    const topPx = (spanRect.top - mirrorRect.top) + spanRect.height / 2;

    const dot = document.createElement("span");
    dot.className = "bp-dot";
    dot.dataset.line = String(lineIdx + 1);
    dot.dataset.bpIndex = String(bpIdx);
    dot.style.top = `${Number.isFinite(topPx) ? topPx : paddingTop + lineIdx * lineHeight + lineHeight / 2}px`;
    dot.style.transform = "translateY(-50%)";

    if (allDone || bpIdx < reachedCount) {
      dot.classList.add("hit", "active");
    }

    breakpointGutter.appendChild(dot);
  });

  if (typeof updateBreakpointNavState === "function") {
    updateBreakpointNavState();
  }
}

window.renderBreakpointDots = function () {
  syncBreakpointDotsWithMirror();
};

if (typeof ResizeObserver !== "undefined" && codeEditor) {
  const editorResizeObserver = new ResizeObserver(() => {
    requestAnimationFrame(syncBreakpointDotsWithMirror);
  });
  editorResizeObserver.observe(codeEditor);
}

[runBtn, breakpointBtn, clearBtn].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("click", () => setTimeout(syncBreakpointDotsWithMirror, 0));
});

if (typeof prevBreakpointBtn !== "undefined" && prevBreakpointBtn) {
  prevBreakpointBtn.addEventListener("click", () =>
    setTimeout(syncBreakpointDotsWithMirror, 0)
  );
}

window.addEventListener("resize", () => requestAnimationFrame(syncBreakpointDotsWithMirror));
window.addEventListener("load", () => {
  syncBreakpointDotsWithMirror();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncBreakpointDotsWithMirror);
  }
});

setTimeout(syncBreakpointDotsWithMirror, 0);

function equalizeEditorAndConsoleHeights() {
  if (!codeEditor || !consoleOutput) return;

  const editorWrap =
    codeEditor.closest(".editor-shell, .editor-pane, .code-editor-wrap") || codeEditor;
  const consoleWrap =
    consoleOutput.closest(".console-pane, .console-wrap") || consoleOutput;

  editorWrap.style.height = "auto";
  consoleWrap.style.height = "auto";
  codeEditor.style.height = "auto";
  consoleOutput.style.height = "auto";
  if (typeof breakpointGutter !== "undefined" && breakpointGutter) {
    breakpointGutter.style.height = "auto";
  }

  const mirror = document.getElementById("editor-wrap-mirror");
  const mirrorHeight = mirror ? mirror.scrollHeight : 0;

  const editorHeight = Math.max(
    codeEditor.scrollHeight || 0,
    editorWrap.scrollHeight || 0,
    mirrorHeight
  );
  const consoleHeight = Math.max(
    consoleOutput.scrollHeight || 0,
    consoleWrap.scrollHeight || 0
  );

  const targetHeight = Math.ceil(Math.max(editorHeight, consoleHeight));
  if (!targetHeight) return;

  editorWrap.style.height = `${targetHeight}px`;
  consoleWrap.style.height = `${targetHeight}px`;
  codeEditor.style.height = `${targetHeight}px`;
  consoleOutput.style.height = `${targetHeight}px`;

  if (typeof breakpointGutter !== "undefined" && breakpointGutter) {
    breakpointGutter.style.height = `${targetHeight}px`;
  }
}

const _prevSyncMirror =
  typeof syncBreakpointDotsWithMirror === "function"
    ? syncBreakpointDotsWithMirror
    : null;

if (_prevSyncMirror) {
  window.syncBreakpointDotsWithMirror = function () {
    _prevSyncMirror();
    equalizeEditorAndConsoleHeights();
  };
}

window.addEventListener("load", () => {
  requestAnimationFrame(equalizeEditorAndConsoleHeights);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(equalizeEditorAndConsoleHeights));
  }
});

window.addEventListener("resize", () => {
  requestAnimationFrame(equalizeEditorAndConsoleHeights);
});

setTimeout(equalizeEditorAndConsoleHeights, 0);

function copyEditorHeightToConsole() {
  if (!codeEditor || !consoleOutput) return;

  const editorBox =
    codeEditor.closest(".editor-shell, .code-editor-wrap") || codeEditor;
  const consoleBox =
    consoleOutput.closest(".console-wrap") || consoleOutput;

  // Limpar altura forçada anterior na consola para medir o editor no seu tamanho natural
  consoleBox.style.height = "auto";
  consoleOutput.style.height = "auto";

  const editorRect = editorBox.getBoundingClientRect();
  const editorHeight = Math.round(editorRect.height);
  if (!editorHeight) return;

  const consoleCs = window.getComputedStyle(consoleBox);
  const outputCs = window.getComputedStyle(consoleOutput);

  const consoleBorderY =
    (parseFloat(consoleCs.borderTopWidth) || 0) +
    (parseFloat(consoleCs.borderBottomWidth) || 0);
  const outputBorderY =
    (parseFloat(outputCs.borderTopWidth) || 0) +
    (parseFloat(outputCs.borderBottomWidth) || 0);

  const boxTarget =
    consoleCs.boxSizing === "border-box"
      ? editorHeight
      : Math.max(0, editorHeight - consoleBorderY);

  const outputTarget =
    outputCs.boxSizing === "border-box"
      ? editorHeight
      : Math.max(0, editorHeight - outputBorderY);

  if (consoleBox !== consoleOutput) {
    consoleBox.style.height = `${boxTarget}px`;
  }
  consoleOutput.style.height = `${outputTarget}px`;

  if (typeof breakpointGutter !== "undefined" && breakpointGutter) {
    breakpointGutter.style.height = `${editorHeight}px`;
  }
}

const _prevEqualize =
  typeof equalizeEditorAndConsoleHeights === "function"
    ? equalizeEditorAndConsoleHeights
    : null;

window.equalizeEditorAndConsoleHeights = function () {
  copyEditorHeightToConsole();
};

const _prevSyncMirrorCopy =
  typeof syncBreakpointDotsWithMirror === "function"
    ? syncBreakpointDotsWithMirror
    : null;

if (_prevSyncMirrorCopy) {
  window.syncBreakpointDotsWithMirror = function () {
    _prevSyncMirrorCopy();
    copyEditorHeightToConsole();
  };
}

if (typeof ResizeObserver !== "undefined" && codeEditor) {
  const editorBoxTarget =
    codeEditor.closest(".editor-shell, .code-editor-wrap") || codeEditor;
  const copyHeightObserver = new ResizeObserver(() => {
    requestAnimationFrame(copyEditorHeightToConsole);
  });
  copyHeightObserver.observe(editorBoxTarget);
}

window.addEventListener("load", () => {
  requestAnimationFrame(copyEditorHeightToConsole);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => requestAnimationFrame(copyEditorHeightToConsole));
  }
});

window.addEventListener("resize", () => {
  requestAnimationFrame(copyEditorHeightToConsole);
});

setTimeout(copyEditorHeightToConsole, 0);
