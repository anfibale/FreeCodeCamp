// ============================================================================
// .JS — Script principal do editor (execução isolada, foco e erros)
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNÂNCIA DE TEMA (Global_theme.css) ----------------
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Atualiza o rótulo do botão de tema conforme a classe ativa no <body>
  function updateThemeButton() {
    if (!themeToggleBtn) return;
    const isDark = document.body.classList.contains("dark-mode");
    themeToggleBtn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }

  // Liga o clique do botão de tema e sincroniza o estado inicial
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      updateThemeButton();
    });
    updateThemeButton();
  }

  // ---------------- ACORDEÃO DE STEPS (COLUNA ESQUERDA) ----------------
  const challengeSection = document.getElementById("challenge-test");

  // Delegação de eventos para abrir/recolher os separadores Step 1..11 em linha
  challengeSection?.addEventListener("click", (event) => {
    const tab = event.target.closest(".step-tab");
    if (!tab || !challengeSection.contains(tab)) return;

    const tabs = Array.from(challengeSection.querySelectorAll(".step-tab"));
    const controlsId = tab.getAttribute("aria-controls");
    const targetPanel = controlsId ? document.getElementById(controlsId) : null;
    const isOpen = tab.getAttribute("aria-expanded") === "true";

    // Fecha todos os passos para manter apenas um aberto de cada vez
    tabs.forEach((otherTab) => {
      const otherPanelId = otherTab.getAttribute("aria-controls");
      const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;

      otherTab.classList.remove("active");
      otherTab.setAttribute("aria-selected", "false");
      otherTab.setAttribute("aria-expanded", "false");

      if (otherPanel) {
        otherPanel.classList.remove("active");
        otherPanel.hidden = true;
      }
    });

    // Abre o passo clicado se estava recolhido
    if (!isOpen) {
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("aria-expanded", "true");

      if (targetPanel) {
        targetPanel.classList.add("active");
        targetPanel.hidden = false;
      }
    }
  });

  // ---------------- VERIFICAÇÕES (COLUNA DIREITA: Step # - "") ----------------
  // Atualiza o estado de uma linha ("", "passed" -> "Passed", "retry" -> "try again")
  function setCheckStepStatus(stepNumber, status) {
    const row = document.querySelector(`#check-test .check-row[data-step="${stepNumber}"]`);
    const statusEl = row?.querySelector(".check-status");
    if (!row || !statusEl) return;

    if (status === "passed") {
      row.dataset.status = "passed";
      statusEl.textContent = "Passed";
    } else if (status === "retry") {
      row.dataset.status = "retry";
      statusEl.textContent = "try again";
    } else {
      row.dataset.status = "";
      statusEl.textContent = "";
    }
  }

  // ---------------- UTILITÁRIOS DE CAMINHO E METADADOS ----------------
  const challengeTitleEl = document.querySelector("#test-console .tc-title");
  const badgesContainerEl = document.querySelector("#test-console .project-header-badges");

  // Decompõe um caminho (URL ou file://) em segmentos limpos
  function getPathSegments(rawPath) {
    if (!rawPath) return [];
    let decoded = rawPath;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      decoded = rawPath;
    }
    return decoded
      .split(/[?#]/)[0]
      .replace(/\\/g, "/")
      .split("/")
      .filter(Boolean);
  }

  // Extrai o título limpo do desafio a partir da pasta atual ou do referrer
  function getChallengeTitleFromPath() {
    const candidates = [window.location.pathname, document.referrer];

    for (const raw of candidates) {
      const parts = getPathSegments(raw);
      if (!parts.length) continue;

      const lastPart = parts[parts.length - 1];
      const folderName = /\.[a-z0-9]+$/i.test(lastPart)
        ? parts[parts.length - 2]
        : lastPart;

      if (!folderName) continue;

      const normalized = folderName
        .replace(/^\d+[_\-\s]+/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim();

      if (normalized && normalized.toLowerCase() !== "sctruct page") {
        return normalized;
      }
    }

    return "Editor Web";
  }

  if (challengeTitleEl) {
    challengeTitleEl.textContent = getChallengeTitleFromPath();
  }

  // Recolhe listas de projetos de qualquer fonte global disponível
  function collectProjectsList() {
    const allData = window.ALL_Data;
    if (allData && typeof allData === "object") {
      return [
        ...(Array.isArray(allData.CERTIFICATIONS_ALL_PROJECTS_DATA)
          ? allData.CERTIFICATIONS_ALL_PROJECTS_DATA
          : []),
        ...(Array.isArray(allData.LEGACY_ALL_PROJECTS_DATA)
          ? allData.LEGACY_ALL_PROJECTS_DATA
          : [])
      ];
    }

    return (
      window.CERT_1_PROJECTS_DATA ||
      window.CERT_PROJECTS_DATA ||
      window.PROJECTS_DATA ||
      []
    );
  }

  // Resolve tipo (Workshop/Lab) e estado (wip) via dataset global ou nome da pasta
  function resolveProjectMeta() {
    const segments = [
      ...getPathSegments(window.location.pathname),
      ...getPathSegments(document.referrer)
    ];

    const projects = collectProjectsList();
    const matched = Array.isArray(projects)
      ? projects.find((item) => item?.folder && segments.includes(item.folder))
      : null;

    if (matched) {
      const kind = String(matched.kind || "").toLowerCase() === "lab" ? "lab" : "workshop";
      return {
        kind,
        kindLabel: kind === "lab" ? "Lab" : "Workshop",
        wip: typeof matched.wip === "boolean" ? matched.wip : null
      };
    }

    const folderMatch = segments.find((seg) => /\((workshop|lab)\)$/i.test(seg));
    if (folderMatch) {
      const isLab = /\(lab\)$/i.test(folderMatch);
      return {
        kind: isLab ? "lab" : "workshop",
        kindLabel: isLab ? "Lab" : "Workshop",
        wip: null
      };
    }

    return null;
  }

  // Renderiza os badges dinamicamente sem usar innerHTML
  function renderProjectBadges() {
    if (!badgesContainerEl) return;
    const meta = resolveProjectMeta();
    badgesContainerEl.replaceChildren();
    if (!meta) return;

    const kindBadge = document.createElement("span");
    kindBadge.className = `project-badge project-badge--${meta.kind}`;
    kindBadge.textContent = meta.kindLabel;
    badgesContainerEl.appendChild(kindBadge);

    if (typeof meta.wip === "boolean") {
      const statusBadge = document.createElement("span");
      statusBadge.className = `project-badge ${
        meta.wip ? "project-badge--wip" : "project-badge--done"
      }`;
      statusBadge.textContent = meta.wip ? "Em desenvolvimento" : "Concluído";
      badgesContainerEl.appendChild(statusBadge);
    }
  }

  renderProjectBadges();

  // ---------------- ESTADO INICIAL DO EDITOR ----------------
  const codeState = {
    html: `<!-- let's start! -->`,
    css: `/* let's start! */`,
    js: `// let's start!`,
    jsx: `{/* let's start! */}`,
    py: `# let's start!`
  };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)",
    py: "Editor (Python)"
  };

  // ---------------- REFERÊNCIAS DO DOM ----------------
  const editorTextarea = document.getElementById("code-editor");
  const lineNumbersEl = document.getElementById("line-numbers");
  const activeEditorLabel = document.getElementById("active-editor-label");
  const activeOutputLabel = document.getElementById("active-output-label");
  const editorStatusEl = document.getElementById("editor-status");
  const outputPaneEl = document.querySelector("[data-output-pane]");

  const editorTabs = Array.from(document.querySelectorAll("[data-editor-tab]"));
  const outputTabs = Array.from(document.querySelectorAll("[data-output-tab]"));

  const consoleView = document.getElementById("console-view");
  const previewView = document.getElementById("preview-view");
  const consoleLogsEl = document.getElementById("console-logs");
  const previewFrame = document.getElementById("preview-frame");

  const btnRun = document.getElementById("btn-run");
  const btnClear = document.getElementById("btn-clear");

  const userInputForm = document.getElementById("user-input-form");
  const userInputEl = document.getElementById("user-input");

  let activeEditorTab = null;
  let focusTimeoutId = null;

  // ---------------- ESTADO DE VALIDAÇÃO / ERRO NO RODAPÉ ----------------
  function setEditorStatus(message = "", variant = "") {
    if (!editorStatusEl) return;
    editorStatusEl.textContent = message;
    editorStatusEl.classList.remove("is-error", "is-warning");
    if (variant) editorStatusEl.classList.add(variant);
  }

  // Destaca o painel de saída ("salta para a frente") após execução válida
  function focusOutputPane() {
    if (!outputPaneEl) return;
    outputPaneEl.classList.remove("is-focused");
    void outputPaneEl.offsetWidth;
    outputPaneEl.classList.add("is-focused");
    clearTimeout(focusTimeoutId);
    focusTimeoutId = setTimeout(() => {
      outputPaneEl.classList.remove("is-focused");
    }, 900);
  }

  // Deteta se o JS interage com o utilizador via consola/diálogo
  function jsInteractsWithUser(code) {
    return /\b(console\.(log|warn|error|info|table|dir)|prompt|confirm|alert|readline)\s*\(/i.test(code);
  }

  // Remove a linha inicial "let's start!" se for apenas comentário base
  function stripStarterComment(tab, code) {
    const patterns = {
      html: /^\s*<!--\s*let's start!\s*-->\s*/i,
      css: /^\s*\/\*\s*let's start!\s*\*\/\s*/i,
      js: /^\s*\/\/\s*let's start![^\n]*\n?/i,
      jsx: /^\s*\{\s*\/\*\s*let's start!\s*\*\/\s*\}\s*/i,
      py: /^\s*#\s*let's start![^\n]*\n?/i
    };
    const rx = patterns[tab];
    return rx ? code.replace(rx, "") : code;
  }

  // Validação leve do código do separador ativo antes de executar
  function validateActiveCode(tab, code) {
    const withoutComment = stripStarterComment(tab, code).trim();
    if (!withoutComment) {
      return { ok: false, message: "código não válido", variant: "is-warning" };
    }

    if (tab === "jsx" || tab === "py") {
      return { ok: false, message: "código não válido", variant: "is-warning" };
    }

    if (tab === "js") {
      try {
        // Verifica sintaxe sem executar
        new Function(code);
      } catch {
        return { ok: false, message: "código não válido", variant: "is-error" };
      }
    }

    return { ok: true, message: "", variant: "" };
  }

  // ---------------- NUMERAÇÃO DE LINHAS ----------------
  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;
    const lines = editorTextarea.value.split("\n");
    lineNumbersEl.textContent = lines.map((_, i) => String(i + 1)).join("\n");
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  }

  if (editorTextarea && lineNumbersEl) {
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    editorTextarea.addEventListener("input", () => {
      if (!activeEditorTab) return;
      codeState[activeEditorTab] = editorTextarea.value;
      setEditorStatus("");
      updateLineNumbers();
    });

    // Permite usar Tab para indentar com 2 espaços
    editorTextarea.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      event.preventDefault();
      const start = editorTextarea.selectionStart;
      const end = editorTextarea.selectionEnd;
      editorTextarea.value =
        editorTextarea.value.slice(0, start) + "  " + editorTextarea.value.slice(end);
      editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
      if (activeEditorTab) {
        codeState[activeEditorTab] = editorTextarea.value;
      }
      setEditorStatus("");
      updateLineNumbers();
    });
  }

  // ---------------- ALTERNÂNCIA DO EDITOR ----------------
  function switchEditorTab(tab) {
    const visibleTabs = editorTabs.filter((btn) => !btn.hidden);
    if (!visibleTabs.length) return;

    const targetBtn =
      visibleTabs.find((btn) => btn.dataset.editorTab === tab) || visibleTabs[0];
    const targetTab = targetBtn.dataset.editorTab;

    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }

    activeEditorTab = targetTab;

    editorTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.editorTab === targetTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    if (activeEditorLabel) {
      activeEditorLabel.textContent = editorLabels[targetTab] || "Editor";
    }

    if (editorTextarea) {
      editorTextarea.value = codeState[targetTab] ?? "";
      editorTextarea.scrollTop = 0;
    }

    setEditorStatus("");
    updateLineNumbers();
  }

  editorTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden) switchEditorTab(btn.dataset.editorTab);
    });
  });

  // ---------------- ALTERNÂNCIA DE SAÍDA ----------------
  function switchOutputTab(tab) {
    const visibleTabs = outputTabs.filter((btn) => !btn.hidden);
    if (!visibleTabs.length) return;

    const targetBtn =
      visibleTabs.find((btn) => btn.dataset.outputTab === tab) || visibleTabs[0];
    const targetTab = targetBtn.dataset.outputTab;

    outputTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.outputTab === targetTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    const isConsole = targetTab === "console";
    if (consoleView) consoleView.classList.toggle("active", isConsole);
    if (previewView) previewView.classList.toggle("active", !isConsole);
    if (userInputForm) userInputForm.hidden = !isConsole;
    if (activeOutputLabel) {
      activeOutputLabel.textContent = isConsole ? "Console" : "Preview";
    }
  }

  outputTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!btn.hidden) switchOutputTab(btn.dataset.outputTab);
    });
  });

  // ---------------- LOGS DO CONSOLE ----------------
  function appendLog(type, text) {
    if (!consoleLogsEl || !consoleView) return;
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;
    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  function clearConsole() {
    if (consoleLogsEl) consoleLogsEl.replaceChildren();
  }

  window.addEventListener("message", (event) => {
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    const data = event.data;
    if (!data || data.source !== "playground-iframe") return;

    appendLog(data.type, data.message);

    // Se ocorrer erro de execução no iframe, mostra no rodapé e salta para o Console
    if (data.type === "error") {
      setEditorStatus("erro de execução", "is-error");
      switchOutputTab("console");
      focusOutputPane();
    }
  });

  // ---------------- EXECUÇÃO ISOLADA DO EDITOR ATIVO ----------------
  function runCode({ shouldFocusOutput = false } = {}) {
    if (!previewFrame) return;

    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }

    clearConsole();
    setEditorStatus("");

    const currentTab = activeEditorTab || "html";
    const currentCode = codeState[currentTab] ?? "";

    // JSX e PY não são compilados no iframe isolado
    if (currentTab === "jsx" || currentTab === "py") {
      if (stripStarterComment(currentTab, currentCode).trim()) {
        appendLog(
          "warn",
          `Nota: o preview executa apenas o separador ativo em HTML, CSS ou JS puro (${currentTab.toUpperCase()} não é compilado aqui).`
        );
      }
      if (shouldFocusOutput) {
        setEditorStatus("código não válido", "is-warning");
        switchOutputTab("console");
        focusOutputPane();
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const validation = validateActiveCode(currentTab, currentCode);
    if (!validation.ok) {
      if (shouldFocusOutput) {
        setEditorStatus(validation.message, validation.variant);
      }
      previewFrame.srcdoc = `<!DOCTYPE html><html lang="pt"><head><meta charset="UTF-8" /></head><body></body></html>`;
      return;
    }

    const bridgeScript = `
      (function () {
        function formatArg(arg) {
          if (typeof arg === "object" && arg !== null) {
            try { return JSON.stringify(arg, null, 2); } catch { return String(arg); }
          }
          return String(arg);
        }

        function send(type, args) {
          const message = Array.from(args).map(formatArg).join(" ");
          parent.postMessage({ source: "playground-iframe", type, message }, "*");
        }

        const origLog = console.log;
        const origWarn = console.warn;
        const origError = console.error;

        console.log = function (...args) { send("info", args); origLog.apply(console, args); };
        console.warn = function (...args) { send("warn", args); origWarn.apply(console, args); };
        console.error = function (...args) { send("error", args); origError.apply(console, args); };

        window.addEventListener("error", (e) => {
          send("error", [e.message || "Erro de execução"]);
        });

        window.addEventListener("message", (event) => {
          if (event.source !== window.parent) return;
          const data = event.data;
          if (!data || data.target !== "playground-eval") return;
          try {
            const fn = new Function(data.code);
            const result = fn();
            if (result !== undefined) {
              send("result", ["← " + formatArg(result)]);
            }
          } catch (err) {
            send("error", [String(err)]);
          }
        });
      })();
    `;

    let styleBlock = "";
    let bodyContent = "";
    let scriptBlock = "";

    if (currentTab === "css") {
      styleBlock = `<style>${currentCode.replace(/<\/style>/gi, "<\\/style>")}</style>`;
    } else if (currentTab === "js") {
      const safeJs = currentCode.replace(/<\/script>/gi, "<\\/script>");
      scriptBlock = `
        <script>${bridgeScript}<\/script>
        <script>
          try {
            ${safeJs}
          } catch (err) {
            console.error(String(err));
          }
        <\/script>
      `;
    } else {
      bodyContent = currentCode;
      scriptBlock = `<script>${bridgeScript}<\/script>`;
    }

    previewFrame.srcdoc = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8" />
  ${styleBlock}
</head>
<body>
  ${bodyContent}
  ${scriptBlock}
</body>
</html>`;

    // Foco automático conforme o separador/interação quando clicado em Executar
    if (shouldFocusOutput) {
      if (currentTab === "html" || currentTab === "css") {
        switchOutputTab("preview");
      } else if (currentTab === "js" && jsInteractsWithUser(currentCode)) {
        switchOutputTab("console");
      }
      focusOutputPane();
    }
  }

  btnRun?.addEventListener("click", () => runCode({ shouldFocusOutput: true }));
  btnClear?.addEventListener("click", clearConsole);

  // ---------------- COMANDOS INTERATIVOS ----------------
  if (userInputForm && userInputEl) {
    userInputForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const command = userInputEl.value.trim();
      if (!command) return;

      appendLog("cmd", `> ${command}`);
      previewFrame?.contentWindow?.postMessage(
        { target: "playground-eval", code: command },
        "*"
      );
      userInputEl.value = "";
    });
  }

  // ---------------- INICIALIZAÇÃO ----------------
  switchEditorTab("html");
  switchOutputTab("console");
  runCode({ shouldFocusOutput: false });
});