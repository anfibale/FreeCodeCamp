// Fonte única dos projetos: array carregado externamente por `projects-data.js` (se existir)
const rawProjects = Array.isArray(window.CERT_PROJECTS_DATA)
  ? window.CERT_PROJECTS_DATA
  : [];

document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNÂNCIA DE TEMA (Global_theme.css) ----------------
  const themeToggleBtn = document.getElementById("theme-toggle");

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

  // ---------------- NUMERAÇÃO DE LINHAS ----------------
  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;
    const lineCount = editorTextarea.value.split("\n").length;
    lineNumbersEl.textContent = Array.from(
      { length: lineCount },
      (_, i) => i + 1
    ).join("\n");
  }

  editorTextarea.addEventListener("scroll", () => {
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  });

  editorTextarea.addEventListener("input", () => {
    if (!activeEditorTab) return;
    codeState[activeEditorTab] = editorTextarea.value;
    updateLineNumbers();
  });

  // Permite usar Tab para indentar com 2 espaços
  editorTextarea.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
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
      updateLineNumbers();
    }
  });

  // ---------------- ALTERNÂNCIA DO EDITOR (HTML/CSS/JS/JSX) ----------------
  function switchEditorTab(requestedTab) {
    const availableTabs = getAvailableEditorTabs();
    if (availableTabs.length === 0) {
      editorTextarea.value = "";
      activeEditorLabel.textContent = "Sem editor";
      updateLineNumbers();
      return;
    }

    if (activeEditorTab && codeState[activeEditorTab] !== undefined) {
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

    activeEditorLabel.textContent = editorLabels[nextTab] || "Editor";
    editorTextarea.value = codeState[nextTab] ?? "";
    editorTextarea.scrollTop = 0;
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
      consoleView.classList.remove("active");
      previewView.classList.remove("active");
      if (userInputForm) userInputForm.hidden = true;
      activeOutputLabel.textContent = "Sem saída";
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
    consoleView.classList.toggle("active", isConsole);
    previewView.classList.toggle("active", !isConsole);
    activeOutputLabel.textContent = isConsole ? "Console" : "Preview";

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
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;
    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  function clearConsole() {
    consoleLogsEl.innerHTML = "";
  }

  // Ouve mensagens enviadas pelo iframe (console.* e erros)
  window.addEventListener("message", (event) => {
    if (!event.data || event.data.source !== "playground-iframe") return;
    appendLog(event.data.type, event.data.message);
  });

  // ---------------- EXECUÇÃO NO IFRAME ----------------
  function runCode() {
    if (activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }
    clearConsole();

    const jsxBtn = document.querySelector('[data-editor-tab="jsx"]');
    const jsBtn = document.querySelector('[data-editor-tab="js"]');
    if (jsxBtn && !jsxBtn.hidden && jsBtn && jsBtn.hidden && codeState.jsx.trim()) {
      appendLog(
        "warn",
        "Nota: o separador JSX está visível, mas este preview executa apenas HTML/CSS/JS puro."
      );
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
          if (!event.data || event.data.target !== "playground-eval") return;
          try {
            const result = eval(event.data.code);
            if (result !== undefined) {
              send("result", ["← " + formatArg(result)]);
            }
          } catch (err) {
            send("error", [err.toString()]);
          }
        });
      })();
    `;

    const safeJs = codeState.js.replace(/<\/script>/gi, "<\\/script>");

    previewFrame.srcdoc = `<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8" />
  <style>${codeState.css}</style>
</head>
<body>
  ${codeState.html}
  <script>${bridgeScript}<\/script>
  <script>
    try {
      ${safeJs}
    } catch (err) {
      console.error(err.toString());
    }
  <\/script>
</body>
</html>`;
  }

  btnRun.addEventListener("click", runCode);
  btnClear.addEventListener("click", clearConsole);

  // ---------------- INPUT DO UTILIZADOR ----------------
  if (userInputForm) {
    if (userInputForm.hidden) {
      userInputForm.dataset.staticHidden = "true";
    }

    userInputForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const command = userInputEl.value.trim();
      if (!command) return;

      appendLog("cmd", `> ${command}`);

      if (previewFrame.contentWindow) {
        previewFrame.contentWindow.postMessage(
          { target: "playground-eval", code: command },
          "*"
        );
      }

      userInputEl.value = "";
    });
  }

  // ---------------- INICIALIZAÇÃO ----------------
  switchEditorTab("html");
  switchOutputTab("console");
  runCode();
});