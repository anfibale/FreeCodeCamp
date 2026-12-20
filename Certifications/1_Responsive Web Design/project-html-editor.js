const htmlEditor = document.getElementById("html-editor");
const lineNumbers = document.getElementById("html-line-numbers");
const htmlPreview = document.getElementById("html-preview");

function updateEditorLayout() {
  const style = window.getComputedStyle(htmlEditor);
  const lineHeight = parseFloat(style.lineHeight) || 22;
  const lines = htmlEditor.value.split("\n");
  const mirror = document.createElement("div");
  Object.assign(mirror.style, {
    position: "fixed",
    top: "0",
    left: "-100000px",
    visibility: "hidden",
    boxSizing: "border-box",
    width: `${htmlEditor.clientWidth}px`,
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

  htmlEditor.style.height = "auto";
  const height = Math.max(460, htmlEditor.scrollHeight);
  htmlEditor.style.height = `${height}px`;
  lineNumbers.style.height = `${height}px`;
  htmlEditor.closest(".editor-wrapper").style.height = `${height + 2}px`;
  htmlPreview.style.height = `${height}px`;
  htmlPreview.closest(".editor-wrapper").style.height = `${height + 2}px`;
}

function renderHtmlPreview() {
  htmlPreview.srcdoc = htmlEditor.value;
}

htmlEditor.addEventListener("input", () => {
  renderHtmlPreview();
  updateEditorLayout();
});
window.addEventListener("resize", updateEditorLayout);
renderHtmlPreview();
updateEditorLayout();

const projects = window.CERT_1_PROJECTS_DATA || [];
const projectFolder = decodeURIComponent(window.location.pathname)
  .split("/")
  .filter(Boolean)
  .find((segment) => projects.some((project) => project.folder === segment));
const project = projects.find((item) => item.folder === projectFolder);

if (project) {
  const title = document.querySelector(".project-title-group h2");
  const badges = document.querySelector(".project-header-badges");
  if (title) title.textContent = project.title;
  if (project.title) document.title = `${project.title} - freeCodeCamp`;

  if (badges) {
    const kind = project.kind === "lab" ? "lab" : "workshop";
    const kindLabel = kind === "lab" ? "Lab" : "Workshop";
    const status = project.wip ? "wip" : "done";
    const statusLabel = project.wip ? "Em desenvolvimento" : "Concluído";
    const kindBadge = document.createElement("span");
    const statusBadge = document.createElement("span");
    kindBadge.className = `project-badge project-badge--${kind}`;
    kindBadge.textContent = kindLabel;
    statusBadge.className = `project-badge project-badge--${status}`;
    statusBadge.textContent = statusLabel;
    badges.replaceChildren(kindBadge, statusBadge);
  }
}
