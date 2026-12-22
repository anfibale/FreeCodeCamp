// Referências principais do DOM para secções, estado vazio e alternância de tema.
const sectionsContainer = document.getElementById("sections-container");
const noResults = document.getElementById("no-results");
const themeToggle = document.getElementById("theme-toggle");

// Lista bruta de projetos injetada pela página da certificação legada.
const rawProjects = Array.isArray(window.FCC_LEGACY_PROJECTS) ? window.FCC_LEGACY_PROJECTS : [];
const certKey = document.body.dataset.certKey || "legacy-cert";

// Comparação natural (suporta números embutidos e ignora maiúsculas/acentos base).
function naturalCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

// Escapa caracteres especiais para evitar quebras/XSS ao montar strings HTML.
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Remove o prefixo numérico inicial de um rótulo ou nome de pasta.
function formatDisplayLabel(label) {
  return String(label || "").replace(/^\d+[\s._-]*/, "");
}

// Devolve o último segmento de um caminho (normalmente o nome da pasta do projeto).
function getFolderSegment(item) {
  const source = item?.folder || item?.path || "";
  const parts = String(source)
    .replace(/\\/g, "/")
    .split("/")
    .filter(Boolean);
  return parts.at(-1) || "";
}

// Extrai o número inicial da pasta do projeto para ordenação numérica real.
function leadingFolderOrder(item) {
  const candidates = [
    getFolderSegment(item),
    item?.folder,
    item?.path,
    item?.title,
    item?.module
  ];

  for (const candidate of candidates) {
    const match = String(candidate || "").match(/(?:^|[\\/])?(\d+)[\s._-]/);
    if (match) return Number(match[1]);

    const startsWithDigits = String(candidate || "").match(/^(\d+)/);
    if (startsWithDigits) return Number(startsWithDigits[1]);
  }

  return Number.POSITIVE_INFINITY;
}

// Constrói o URL relativo para o index.html do projeto codificando cada segmento.
function buildHref(relPath) {
  return `${String(relPath || "").replace(/\\/g, "/").replace(/\/+$/, "")}/index.html`
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

// Define classe e rótulo do badge com base no estado `wip` do projeto.
function getWipBadge(item) {
  const isWip = Boolean(item?.wip);
  return {
    isWip,
    className: isWip ? "project-badge--wip" : "project-badge--done",
    label: isWip ? "Em desenvolvimento" : "Concluído"
  };
}

// Ordena e renderiza os cartões da secção por ordem numérica da pasta e estado `wip`.
function render() {
  if (!sectionsContainer) return;

  sectionsContainer.innerHTML = "";

  const sorted = rawProjects.slice().sort((a, b) => {
    const folderA = getFolderSegment(a);
    const folderB = getFolderSegment(b);
    const orderA = leadingFolderOrder(a);
    const orderB = leadingFolderOrder(b);

    if (orderA !== orderB) return orderA - orderB;

    const byFolder = naturalCompare(folderA, folderB);
    if (byFolder !== 0) return byFolder;

    return naturalCompare(a?.title || "", b?.title || "");
  });

  if (sorted.length > 0) {
    const rawFolderName = (sorted[0] && sorted[0].module) || certKey;
    const sectionTitle = `Legacy - ${formatDisplayLabel(rawFolderName)}`;

    const section = document.createElement("section");
    section.className = "category-section";

    const heading = document.createElement("h2");
    heading.className = "category-title";
    heading.innerHTML = `
      <span>${escapeHtml(sectionTitle)}</span>
      <span class="count-badge">${sorted.length}</span>
    `;

    const grid = document.createElement("div");
    grid.className = "projects-grid";

    sorted.forEach((item) => {
      const badge = getWipBadge(item);
      const card = document.createElement("a");
      card.className = `project-card ${badge.isWip ? "project-card--wip" : "project-card--done"}`;
      card.href = buildHref(item.path);
      card.dataset.wip = String(badge.isWip);

      const displayTitle = formatDisplayLabel(item.title || getFolderSegment(item));
      card.innerHTML = `
        <span class="project-title">${escapeHtml(displayTitle)}</span>
        <span class="project-badge ${badge.className}">${escapeHtml(badge.label)}</span>
      `;
      grid.appendChild(card);
    });

    section.appendChild(heading);
    section.appendChild(grid);
    sectionsContainer.appendChild(section);
  }

  if (noResults) {
    noResults.classList.toggle("hidden", sorted.length > 0);
  }
}

// Sincroniza o texto do botão com o tema ativo no <body>.
function updateThemeButton() {
  if (!themeToggle) return;
  const isDark = document.body.classList.contains("dark-mode");
  themeToggle.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
}

// Inicializa o tema persistido (padrão: modo escuro).
const savedTheme = localStorage.getItem("fcc-theme");
if (savedTheme === "light") {
  document.body.classList.remove("dark-mode");
} else {
  document.body.classList.add("dark-mode");
  if (!savedTheme) localStorage.setItem("fcc-theme", "dark");
}

// Alterna entre modo claro e escuro e guarda a preferência.
themeToggle?.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  localStorage.setItem(
    "fcc-theme",
    document.body.classList.contains("dark-mode") ? "dark" : "light"
  );
  updateThemeButton();
});

// Arranque inicial.
updateThemeButton();
render();