const themeToggle = document.getElementById("theme-toggle");
const htmlEditor = document.getElementById("html-editor");
const cssEditor = document.getElementById("css-editor");
const tabHtml = document.getElementById("tab-html");
const tabCss = document.getElementById("tab-css");
const editorModeLabel = document.getElementById("editor-mode-label");
const lineNumbers = document.getElementById("html-line-numbers");
const htmlPreview = document.getElementById("html-preview");

let activeEditor = htmlEditor || cssEditor || null;
let layoutRafId = null;

function escapeStyleTag(css) {
  return String(css || "").replace(/<\/style/gi, "<\\/style");
}

function syncScroll() {
  if (!activeEditor || !lineNumbers) return;
  lineNumbers.scrollTop = activeEditor.scrollTop;
}

// Mede as linhas visuais do editor que está atualmente ativo.
function updateEditorLayout() {
  if (!activeEditor) return;

  const style = window.getComputedStyle(activeEditor);
  const lineHeight = parseFloat(style.lineHeight) || 22;
  const width = activeEditor.clientWidth;
  const lines = activeEditor.value.split("\n");

  if (lineNumbers && width > 0) {
    const mirror = document.createElement("div");

    Object.assign(mirror.style, {
      position: "fixed",
      top: "0",
      left: "-100000px",
      visibility: "hidden",
      pointerEvents: "none",
      boxSizing: "border-box",
      width: `${width}px`,
      padding: style.padding,
      font: style.font,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      tabSize: style.tabSize,
      whiteSpace: "pre-wrap",
      overflowWrap: "break-word",
      wordBreak: "normal"
    });

    const rows = lines.map((line) => {
      const row = document.createElement("div");
      row.textContent = line || "\u200b";
      row.style.minHeight = `${lineHeight}px`;
      mirror.appendChild(row);
      return row;
    });

    document.body.appendChild(mirror);
    const visualLineCounts = rows.map((row) =>
      Math.max(1, Math.round(row.getBoundingClientRect().height / lineHeight))
    );
    mirror.remove();

    const labels = [];
    visualLineCounts.forEach((visualLineCount, index) => {
      labels.push(String(index + 1));
      for (let line = 1; line < visualLineCount; line++) labels.push("");
    });
    lineNumbers.textContent = labels.join("\n");
  }

  activeEditor.style.height = "auto";
  const height = Math.max(460, activeEditor.scrollHeight);
  activeEditor.style.height = `${height}px`;

  const editorWrapper = activeEditor.closest(".editor-wrapper");
  if (editorWrapper) {
    editorWrapper.style.height = `${height + 2}px`;
  }

  if (lineNumbers) {
    lineNumbers.style.height = `${height}px`;
  }

  if (htmlPreview) {
    htmlPreview.style.height = `${height}px`;
    const previewWrapper = htmlPreview.closest(".editor-wrapper");
    if (previewWrapper) {
      previewWrapper.style.height = `${height + 2}px`;
    }
  }

  syncScroll();
}

function scheduleEditorLayout() {
  if (layoutRafId !== null) cancelAnimationFrame(layoutRafId);
  layoutRafId = requestAnimationFrame(() => {
    layoutRafId = null;
    updateEditorLayout();
  });
}

// Alterna entre o editor de HTML e o de CSS.
function switchEditor(type) {
  const isHtml = type === "html";
  const nextEditor = isHtml ? htmlEditor : cssEditor;
  if (!nextEditor) return;

  activeEditor = nextEditor;

  htmlEditor?.classList.toggle("is-hidden", !isHtml);
  cssEditor?.classList.toggle("is-hidden", isHtml);

  tabHtml?.classList.toggle("active", isHtml);
  tabHtml?.setAttribute("aria-selected", String(isHtml));

  tabCss?.classList.toggle("active", !isHtml);
  tabCss?.setAttribute("aria-selected", String(!isHtml));

  if (editorModeLabel) {
    editorModeLabel.textContent = isHtml ? "Editor (HTML)" : "Editor (CSS)";
  }

  scheduleEditorLayout();
}

tabHtml?.addEventListener("click", () => switchEditor("html"));
tabCss?.addEventListener("click", () => switchEditor("css"));

function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

// Mantém a preferência de tema entre as páginas do portfólio.
let savedTheme = null;
try {
  savedTheme = localStorage.getItem("fcc-theme");
} catch {}

if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) {
    try {
      localStorage.setItem("fcc-theme", "dark");
    } catch {}
  }
}

themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  try {
    localStorage.setItem(
      "fcc-theme",
      document.body.classList.contains("dark-mode") ? "dark" : "light"
    );
  } catch {}
  updateThemeButton();
});

// Combina o HTML com o CSS dentro do iframe de pré-visualização.
function renderHtmlPreview() {
  if (!htmlPreview || !htmlEditor) return;

  const html = htmlEditor.value;
  const css = escapeStyleTag(cssEditor ? cssEditor.value : "");

  htmlPreview.srcdoc = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <style>${css}</style>
</head>
<body>
  ${html}
</body>
</html>`;
}

htmlEditor?.addEventListener("input", () => {
  renderHtmlPreview();
  scheduleEditorLayout();
});

cssEditor?.addEventListener("input", () => {
  renderHtmlPreview();
  scheduleEditorLayout();
});

htmlEditor?.addEventListener("scroll", syncScroll);
cssEditor?.addEventListener("scroll", syncScroll);

window.addEventListener("resize", scheduleEditorLayout);
renderHtmlPreview();
scheduleEditorLayout();
updateThemeButton();

function safePathSegments() {
  try {
    return decodeURIComponent(window.location.pathname)
      .split("/")
      .filter(Boolean);
  } catch {
    return window.location.pathname.split("/").filter(Boolean);
  }
}

// Obtém os distintivos do projeto atual a partir dos dados da certificação.
(() => {
  const badges = document.querySelector(".project-header-badges");
  const projects =
    window.CERT_1_PROJECTS_DATA ||
    window.CERT_PROJECTS_DATA ||
    window.PROJECTS_DATA ||
    [];

  if (!badges || !Array.isArray(projects)) return;

  const segments = safePathSegments();
  const folderName = [...segments]
    .reverse()
    .find((segment) => projects.some((item) => item.folder === segment));
  const project = projects.find((item) => item.folder === folderName);
  if (!project) return;

  const kind = project.kind === "lab" ? "lab" : "workshop";
  const kindLabel = kind === "workshop" ? "Workshop" : "Lab";
  const statusClass = project.wip ? "project-badge--wip" : "project-badge--done";
  const statusLabel = project.wip ? "Em desenvolvimento" : "Concluído";

  badges.replaceChildren();

  const kindBadge = document.createElement("span");
  kindBadge.className = `project-badge project-badge--${kind}`;
  kindBadge.textContent = kindLabel;

  const statusBadge = document.createElement("span");
  statusBadge.className = `project-badge ${statusClass}`;
  statusBadge.textContent = statusLabel;

  badges.append(kindBadge, statusBadge);
})();

// Gera o caminho e o título usando os nomes das pastas do URL atual.
(() => {
  const breadcrumb = document.querySelector(
    '.breadcrumb-bar .header-context[data-breadcrumb-root]'
  );
  const title = document.querySelector(".project-title-group h2");
  if (!breadcrumb) return;

  const rootName = breadcrumb.dataset.breadcrumbRoot || "Certifications";
  const segments = safePathSegments();
  const rootIndex = segments.lastIndexOf(rootName);
  if (rootIndex === -1) return;

  const trail = segments.slice(rootIndex + 1);
  if (trail.at(-1)?.toLowerCase() === "index.html") trail.pop();

  const clean = trail
    .map((segment) =>
      segment
        .replace(/^\d+_/, "")
        .replace(/\s*\([^)]*\)\s*$/, "")
        .replace(/[_-]+/g, " ")
        .trim()
    )
    .filter(Boolean);

  if (!clean.length) return;
  const projectName = clean.pop();
  if (title && projectName) title.textContent = projectName;
  if (projectName) document.title = `${projectName} - freeCodeCamp`;
  breadcrumb.textContent = clean.join(" / ");
})();