document.addEventListener("DOMContentLoaded", () => {
  // ---------------- ALTERNÂNCIA DE TEMA (Global_theme.css) ----------------
  const themeToggleBtn = document.getElementById("theme-toggle");

  // Atualiza o rótulo do botão de tema de acordo com a classe ativa no <body>
  function updateThemeButton() {
    if (!themeToggleBtn) return;
    const isDark = document.body.classList.contains("dark-mode");
    themeToggleBtn.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
  }

  // Liga o clique do botão de tema e sincroniza o texto inicial
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      updateThemeButton();
    });
    updateThemeButton();
  }

  // ---------------- TÍTULO DINÂMICO A PARTIR DO NOME DA PASTA ----------------
  const challengeTitleEl = document.querySelector("#test-console .tc-title");

  // Extrai o nome limpo da pasta do desafio (ex.: "1_Build a Curriculum Outline (Workshop)" -> "Build a Curriculum Outline")
  function getChallengeTitleFromPath() {
    const candidates = [window.location.pathname, document.referrer];

    for (const raw of candidates) {
      if (!raw) continue;
      let decoded = raw;
      try {
        decoded = decodeURIComponent(raw);
      } catch {
        decoded = raw;
      }

      const cleanPath = decoded.split(/[?#]/)[0].replace(/\\/g, "/");
      const parts = cleanPath.split("/").filter(Boolean);
      if (parts.length === 0) continue;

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

  // ---------------- ESTADO INICIAL DO EDITOR ----------------
  // Guarda o código de cada separador (HTML, CSS, JS, JSX e PY) em memória
  const codeState = {
    html: `<div class="card">\n  <h2>Olá, mundo!</h2>\n  <p id="msg">Clica no botão para testar.</p>\n  <button id="btn-test">Testar JS</button>\n</div>`,
    css: `body {\n  font-family: system-ui, sans-serif;\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n  margin: 0;\n  background: #f1f5f9;\n}\n\n.card {\n  background: #ffffff;\n  padding: 1.5rem 2rem;\n  border-radius: 10px;\n  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.08);\n  text-align: center;\n}\n\nbutton {\n  background: #2563eb;\n  color: #fff;\n  border: none;\n  padding: 0.45rem 0.9rem;\n  border-radius: 6px;\n  cursor: pointer;\n}`,
    js: `let count = 0;\nconst btn = document.getElementById("btn-test");\nconst msg = document.getElementById("msg");\n\nconsole.log("App iniciada!");\n\nif (btn) {\n  btn.addEventListener("click", () => {\n    count++;\n    msg.textContent = \`Clicaste \${count} vez(es)!\`;\n    console.log(\`Clique #\${count}\`);\n  });\n}`,
    jsx: `function App() {\n  return (\n    <div className="card">\n      <h2>Olá, JSX!</h2>\n    </div>\n  );\n}`,
    py: `def saudar(nome: str) -> str:\n    return f"Olá, {nome}!"\n\nprint(saudar("Python"))`
  };

  // Legendas apresentadas no cabeçalho do editor para cada linguagem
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

  const paneHeaders = document.querySelectorAll(".tc-pane-header");
  const editorTabs = document.querySelectorAll("[data-editor-tab]");
  const outputTabs = document.querySelectorAll("[data-output-tab]");

  const consoleView = document.getElementById("console-view");
  const previewView = document.getElementById("preview-view");
  const consoleLogsEl = document.getElementById("console-logs");
  const previewFrame = document.getElementById("preview-frame");

  const btnRun = document.getElementById("btn-run");
  const btnClear = document.getElementById("btn-clear");

  const userInputForm = document.getElementById("user-input-form");
  const userInputEl = document.getElementById("user-input");

  let activeEditorTab = null;

  // ---------------- ESPELHO PARA NUMERAÇÃO COM QUEBRA DE LINHA ----------------
  // Mede quantas linhas visuais cada linha lógica ocupa com o mesmo wrap do textarea
  const mirrorEl = document.createElement("div");
  mirrorEl.setAttribute("aria-hidden", "true");
  mirrorEl.style.position = "fixed";
  mirrorEl.style.visibility = "hidden";
  mirrorEl.style.pointerEvents = "none";
  mirrorEl.style.zIndex = "-1";
  mirrorEl.style.whiteSpace = "pre-wrap";
  mirrorEl.style.overflowWrap = "anywhere";
  mirrorEl.style.wordBreak = "break-word";
  document.body.appendChild(mirrorEl);

  // Sincroniza largura útil e tipografia do espelho com o textarea atual
  function syncMirrorStyles() {
    if (!editorTextarea) return;
    const cs = getComputedStyle(editorTextarea);
    const innerWidth =
      editorTextarea.clientWidth -
      parseFloat(cs.paddingLeft) -
      parseFloat(cs.paddingRight);

    mirrorEl.style.width = `${Math.max(0, innerWidth)}px`;
    mirrorEl.style.fontFamily = cs.fontFamily;
    mirrorEl.style.fontSize = cs.fontSize;
    mirrorEl.style.lineHeight = cs.lineHeight;
    mirrorEl.style.tabSize = cs.tabSize;
    mirrorEl.style.letterSpacing = cs.letterSpacing;
  }

  // Recalcula a coluna de números mostrando o índice apenas na primeira sublinha
  function updateLineNumbers() {
    if (!editorTextarea || !lineNumbersEl) return;
    syncMirrorStyles();

    const cs = getComputedStyle(editorTextarea);
    const lineHeight = parseFloat(cs.lineHeight) || 20;
    const lines = editorTextarea.value.split("\n");
    const output = [];

    lines.forEach((line, index) => {
      mirrorEl.textContent = line.length > 0 ? line : " ";
      const wrappedRows = Math.max(
        1,
        Math.round(mirrorEl.getBoundingClientRect().height / lineHeight)
      );
      output.push(String(index + 1));
      for (let i = 1; i < wrappedRows; i++) {
        output.push("");
      }
    });

    lineNumbersEl.textContent = output.join("\n");
    lineNumbersEl.scrollTop = editorTextarea.scrollTop;
  }

  if (editorTextarea && lineNumbersEl) {
    // Sincroniza o scroll vertical da numeração com o textarea
    editorTextarea.addEventListener("scroll", () => {
      lineNumbersEl.scrollTop = editorTextarea.scrollTop;
    });

    // Guarda alterações no estado e atualiza a numeração ao digitar
    editorTextarea.addEventListener("input", () => {
      if (!activeEditorTab) return;
      codeState[activeEditorTab] = editorTextarea.value;
      updateLineNumbers();
    });

    // Permite usar Tab para indentar com 2 espaços sem perder o foco
    editorTextarea.addEventListener("keydown", (event) => {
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
      updateLineNumbers();
    });
  }

  // Recalcula as quebras visuais ao redimensionar a janela
  window.addEventListener("resize", updateLineNumbers);

  // ---------------- ALTERNÂNCIA DO EDITOR (HTML/CSS/JS/JSX/PY) ----------------
  // Troca o separador ativo respeitando o atributo estático `hidden`
  function switchEditorTab(tab) {
    const visibleTabs = Array.from(editorTabs).filter((btn) => !btn.hidden);
    if (visibleTabs.length === 0) return;

    const targetTab = visibleTabs.some((btn) => btn.dataset.editorTab === tab)
      ? tab
      : visibleTabs[0].dataset.editorTab;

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

    updateLineNumbers();
  }

  // ---------------- ALTERNÂNCIA DE SAÍDA (CONSOLE/PREVIEW) ----------------
  // Alterna entre a vista de logs e o iframe respeitando o atributo `hidden`
  function switchOutputTab(tab) {
    const visibleTabs = Array.from(outputTabs).filter((btn) => !btn.hidden);
    if (visibleTabs.length === 0) return;

    const targetTab = visibleTabs.some((btn) => btn.dataset.outputTab === tab)
      ? tab
      : visibleTabs[0].dataset.outputTab;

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

  // Delegação de cliques nos cabeçalhos dos painéis (.tc-pane-header)
  paneHeaders.forEach((header) => {
    header.addEventListener("click", (event) => {
      const editorTab = event.target.closest("[data-editor-tab]");
      if (editorTab && !editorTab.hidden) {
        switchEditorTab(editorTab.dataset.editorTab);
        return;
      }

      const outputTab = event.target.closest("[data-output-tab]");
      if (outputTab && !outputTab.hidden) {
        switchOutputTab(outputTab.dataset.outputTab);
      }
    });
  });

  // Liga também os botões diretamente como reforço (caso algum seja movido fora do header)
  editorTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.hidden) return;
      switchEditorTab(btn.dataset.editorTab);
    });
  });

  outputTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.hidden) return;
      switchOutputTab(btn.dataset.outputTab);
    });
  });

  // ---------------- LOGS DO CONSOLE ----------------
  // Acrescenta uma linha formatada ao histórico e faz scroll automático para o fundo
  function appendLog(type, text) {
    if (!consoleLogsEl || !consoleView) return;
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`;
    entry.textContent = text;
    consoleLogsEl.appendChild(entry);
    consoleView.scrollTop = consoleView.scrollHeight;
  }

  // Remove todas as mensagens atuais do console
  function clearConsole() {
    if (!consoleLogsEl) return;
    consoleLogsEl.innerHTML = "";
  }

  // Recebe mensagens enviadas pelo iframe (console.log, warn, error e resultados)
  window.addEventListener("message", (event) => {
    if (!event.data || event.data.source !== "playground-iframe") return;
    appendLog(event.data.type, event.data.message);
  });

  // ---------------- EXECUÇÃO NO IFRAME ----------------
  // Reconstrói o documento srcdoc do iframe com HTML, CSS, ponte de console e JS
  function runCode() {
    if (!previewFrame) return;

    if (editorTextarea && activeEditorTab && codeState[activeEditorTab] !== undefined) {
      codeState[activeEditorTab] = editorTextarea.value;
    }

    clearConsole();

    // Script injetado no iframe para encaminhar logs e avaliar comandos interativos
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

    // Escapa fechos </script> para não interromper o HTML do srcdoc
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

  // Liga os botões principais do cabeçalho/secção direita
  if (btnRun) btnRun.addEventListener("click", runCode);
  if (btnClear) btnClear.addEventListener("click", clearConsole);

  // ---------------- INPUT DO UTILIZADOR ----------------
  // Envia comandos JS digitados na barra inferior para avaliação dentro do iframe
  if (userInputForm && userInputEl) {
    userInputForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const command = userInputEl.value.trim();
      if (!command) return;

      appendLog("cmd", `> ${command}`);

      if (previewFrame && previewFrame.contentWindow) {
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