// ============================================================================
// .JSX — Variante alternativa do motor do editor (execução isolada e foco)
// ============================================================================

// Fonte única dos projetos: array carregado externamente por `projects-data.js` (se existir)
const rawProjects = Array.isArray(window.CERT_PROJECTS_DATA)
  ? window.CERT_PROJECTS_DATA
  : [];

document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNÂNCIA DE TEMA (Global_theme.css) ----------------
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Atualiza o rótulo do botão conforme a classe ativa no <body>
  function updateThemeButton() {
    if (!themeToggleBtn) return;
    const isDark = document.body.classList.contains("dark-mode");
    themeToggleBtn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }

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

    // Fecha todos os passos antes de alternar o selecionado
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

  // ---------------- ESTADO INICIAL DO EDITOR ----------------
  // Mantém HTML vazio na abertura para corresponder ao exemplo visual; CSS/JS/JSX ficam prontos
  const codeState = {
    html: "",
    css: `body {\n  font-family: system-ui, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #f1f5f9;\n}\n\n.card {\n  background: #ffffff;\n  padding: 1.5rem 2rem;\n  border-radius: 10px;\n  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);\n  text-align: center;\n}\n\nbutton {\n  background: #2563eb;\n  color: #fff;\n  border: none;\n  padding: 0.45rem 0.9rem;\n  border-radius: 6px;\n  cursor: pointer;\n}`,
    js: `console.log("App iniciada!");`,
    jsx: `function App() {\n  return (\n    <div className="card">\n      <h2>Olá, JSX!</h2>\n    </div>\n  );\n}`
  };

  const editorLabels = {
    html: "Editor (HTML)",
    css: "Editor (CSS)",
    js: "Editor (JavaScript)",
    jsx: "Editor (JSX)"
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

  // ---------------- CONTROLO ESTÁTICO VIA ATRIBUTO `hidden` ----------------
  function getAvailableEditorTabs() {
    return editorTabs.filter((btn) => !btn.hidden);
  }

  function getAvailableOutputTabs() {
    return outputTabs.filter((btn) => !btn.hidden);
  }

  let activeEditorTab = null;
  let activeOutputTab = null;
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

  // Validação leve do código do separador ativo antes de executar
  function validateActiveCode(tab, code) {
    const trimmed = code.trim();
    if (!trimmed) {
      return { ok: false, message: "código não válido", variant: "is-warning" };
    }

    if (tab === "jsx") {
      return { ok: false, message: "código não válido", variant: "is-warning" };
    }

    if (tab === "js") {
      try {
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

  editorTextarea?.addEventListener("scroll", () => {
    if (lineNumbersEl) lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  });

  editorTextarea?.addEventListener("input", () => {
    if (!activeEditorTab) return;
    codeState[activeEditorTab] = editorTextarea.value;
    setEditorStatus("");
    updateLineNumbers();
  });

  // Permite usar Tab para indentar com 2 espaços
  editorTextarea?.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    event.preventDefault();
    const start = editorTextarea.selectionStart;
    const end = editorTextarea.selectionEnd;
    editorTextarea.value =
      editorTextarea.value.substring(0, start) +
      "  " +
      editorTextarea.value.substring(end);
    editorTextarea.selectionStart = editorTextarea.selectionEnd = start + 2;
    if (activeEditorTab) {
      codeState[activeEditorTab] = editorTextarea.value;
    }
    setEditorStatus("");
    updateLineNumbers();
  });

  // ---------------- ALTERNÂNCIA DO EDITOR (HTML/CSS/JS/JSX) ----------------
  function switchEditorTab(requestedTab) {
    const availableTabs = getAvailableEditorTabs();
    if (availableTabs.length === 0) {
      if (editorTextarea) editorTextarea.value = "";
      if (activeEditorLabel) activeEditorLabel.textContent = "Sem editor";
      setEditorStatus("");
      updateLineNumbers();
      return;
    }

    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }

    const matchedBtn =
      availableTabs.find((btn) => btn.dataset.editorTab === requestedTab) ||
      availableTabs[0];

    const nextTab = matchedBtn.dataset.editorTab;
    activeEditorTab = nextTab;

    editorTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.editorTab === nextTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    if (activeEditorLabel) {
      activeEditorLabel.textContent = editorLabels[nextTab] || "Editor";
    }
    if (editorTextarea) {
      editorTextarea.value = codeState[nextTab] ?? "";
      editorTextarea.scrollTop = 0;
    }
    setEditorStatus("");
    updateLineNumbers();
  }

  editorTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.hidden) return;
      switchEditorTab(btn.dataset.editorTab);
    });
  });

  // ---------------- ALTERNÂNCIA DE SAÍDA (CONSOLE/PREVIEW) ----------------
  function switchOutputTab(requestedTab) {
    const availableTabs = getAvailableOutputTabs();

    if (availableTabs.length === 0) {
      consoleView?.classList.remove("active");
      previewView?.classList.remove("active");
      if (userInputForm) userInputForm.hidden = true;
      if (activeOutputLabel) activeOutputLabel.textContent = "Sem saída";
      activeOutputTab = null;
      return;
    }

    const matchedBtn =
      availableTabs.find((btn) => btn.dataset.outputTab === requestedTab) ||
      availableTabs[0];

    const nextTab = matchedBtn.dataset.outputTab;
    activeOutputTab = nextTab;

    outputTabs.forEach((btn) => {
      const isActive = !btn.hidden && btn.dataset.outputTab === nextTab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    const isConsole = nextTab === "console";
    consoleView?.classList.toggle("active", isConsole);
    previewView?.classList.toggle("active", !isConsole);
    if (activeOutputLabel) {
      activeOutputLabel.textContent = isConsole ? "Console" : "Preview";
    }

    if (userInputForm && !userInputForm.dataset.staticHidden) {
      userInputForm.hidden = !isConsole;
    }
  }

  outputTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.hidden) return;
      switchOutputTab(btn.dataset.outputTab);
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

  // Ouve mensagens enviadas pelo iframe (console.*, erros e resultados)
  window.addEventListener("message", (event) => {
    if (!previewFrame || event.source !== previewFrame.contentWindow) return;
    if (!event.data || event.data.source !== "playground-iframe") return;
    appendLog(event.data.type, event.data.message);

    if (event.data.type === "error") {
      setEditorStatus("erro de execução", "is-error");
      switchOutputTab("console");
      focusOutputPane();
    }
  });

  // ---------------- EXECUÇÃO ISOLADA NO IFRAME ----------------
  function runCode({ shouldFocusOutput = false } = {}) {
    if (!previewFrame) return;

    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }
    clearConsole();
    setEditorStatus("");

    const currentTab = activeEditorTab || "html";
    const currentCode = codeState[currentTab] ?? "";

    const jsxBtn = document.querySelector('[data-editor-tab="jsx"]');
    const jsBtn = document.querySelector('[data-editor-tab="js"]');
    if (currentTab === "jsx" && jsxBtn && !jsxBtn.hidden && jsBtn && jsBtn.hidden && currentCode.trim()) {
      appendLog(
        "warn",
        "Nota: o separador JSX está visível, mas este preview executa apenas HTML/CSS/JS puro."
      );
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

  // ---------------- INPUT DO UTILIZADOR ----------------
  if (userInputForm && userInputEl) {
    if (userInputForm.hidden) {
      userInputForm.dataset.staticHidden = "true";
    }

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